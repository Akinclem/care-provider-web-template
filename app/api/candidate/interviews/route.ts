import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { enqueueEmail } from "@/lib/email";
import { generateInterviewBookedTemplate, generateInterviewManagerNotificationTemplate } from "@/lib/email-templates";
import { generateIcs } from "@/lib/ics";
import { format } from "date-fns";
import { SITE } from "@/lib/constants";
import { hasStrictSameOrigin } from "@/lib/csrf";
import { createTeamsMeeting } from "@/lib/graph";

// GET — Fetch available slots for candidates dynamically
export async function GET(req: NextRequest) {
    try {
        // Query bookings to exclude already booked ones
        const bookings = await prisma.interviewBooking.findMany({
            where: {
                status: "SCHEDULED",
                startAt: { gte: new Date() }
            },
            select: { startAt: true }
        });

        const bookedTimes = new Set(
            bookings.map((b) => b.startAt ? new Date(b.startAt).getTime() : 0)
        );

        // Generate slots for the next 45 days
        const slots: any[] = [];
        const today = new Date();
        
        for (let dayOffset = 1; dayOffset <= 45; dayOffset++) {
            const date = new Date(today.getTime() + dayOffset * 24 * 60 * 60 * 1000);
            const dayOfWeek = date.getDay(); // 0 = Sunday, 1 = Monday, 2 = Tuesday, 3 = Wednesday, 4 = Thursday, 5 = Friday, 6 = Saturday

            // Only Tuesday (2), Thursday (4), and Friday (5)
            if (dayOfWeek === 2 || dayOfWeek === 4 || dayOfWeek === 5) {
                // Slots: 11:00, 11:45, 12:30, 13:15, 14:00
                const slotTimes = [
                    { hour: 11, minute: 0 },
                    { hour: 11, minute: 45 },
                    { hour: 12, minute: 30 },
                    { hour: 13, minute: 15 },
                    { hour: 14, minute: 0 },
                ];

                for (let sIdx = 0; sIdx < slotTimes.length; sIdx++) {
                    const timeInfo = slotTimes[sIdx];
                    const startAt = new Date(date.getFullYear(), date.getMonth(), date.getDate(), timeInfo.hour, timeInfo.minute, 0, 0);
                    const endAt = new Date(startAt.getTime() + 45 * 60 * 1000);

                    // Skip if slot start time matches an active booking
                    if (bookedTimes.has(startAt.getTime())) {
                        continue;
                    }

                    // Skip if startAt is in the past
                    if (startAt.getTime() <= today.getTime()) {
                        continue;
                    }

                    slots.push({
                        id: `dyn_${startAt.getTime()}`, // Virtual ID prefixed with dyn_
                        startAt: startAt.toISOString(),
                        endAt: endAt.toISOString(),
                        duration: 45,
                        timezone: "Europe/London"
                    });
                }
            }
        }

        return NextResponse.json(slots);
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

// POST — Candidate books a slot
export async function POST(req: NextRequest) {
    if (!hasStrictSameOrigin(req)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });

    try {
        const body = await req.json();
        const { applicationId, slotId } = body;

        if (!applicationId || !slotId) {
            return NextResponse.json({ error: "applicationId and slotId are required" }, { status: 400 });
        }

        const app = await prisma.jobApplication.findUnique({ where: { id: applicationId } });
        if (!app) return NextResponse.json({ error: "Application not found" }, { status: 404 });

        // Retrieve organizer user
        const admin = await prisma.adminUser.findFirst({
            where: { role: "SUPER_ADMIN" }
        }) || await prisma.adminUser.findFirst();

        if (!admin) {
            return NextResponse.json({ error: "No administrator available to organize the interview." }, { status: 500 });
        }
        const organiserId = admin.id;

        const isDynamic = slotId.startsWith("dyn_");
        let startAt: Date;
        let endAt: Date;
        let finalSlotId = slotId;

        if (isDynamic) {
            const startMs = parseInt(slotId.replace("dyn_", ""), 10);
            startAt = new Date(startMs);
            endAt = new Date(startMs + 45 * 60 * 1000);
        } else {
            const dbSlot = await prisma.interviewSlot.findUnique({ where: { id: slotId } });
            if (!dbSlot) return NextResponse.json({ error: "Slot not found" }, { status: 404 });
            startAt = dbSlot.startAt;
            endAt = dbSlot.endAt;
        }

        let teamsMeetingLink = "";
        let eventLocation = "Microsoft Teams Video Call";

        const hasCredentials = process.env.AZURE_TENANT_ID && process.env.AZURE_CLIENT_ID && process.env.AZURE_CLIENT_SECRET;
        if (hasCredentials) {
            try {
                const meetingSubject = `Interview: ${app.firstName} ${app.lastName} - ${app.role}`;
                const meetingDesc = `<p>Dear ${app.firstName},</p>
<p>Your interview for the <strong>${app.role}</strong> position at ${SITE.name} has been scheduled.</p>
<p>Please click the link below to join the online Teams meeting at the scheduled time.</p>`;

                const meetingResult = await createTeamsMeeting({
                    subject: meetingSubject,
                    description: meetingDesc,
                    startAt,
                    endAt,
                    candidateName: `${app.firstName} ${app.lastName}`,
                    candidateEmail: app.email
                });

                teamsMeetingLink = meetingResult.teamsLink;
                eventLocation = meetingResult.teamsLink || meetingResult.locationName;
            } catch (err: any) {
                console.error("Microsoft Graph booking failed, falling back to email notification:", err);
            }
        }

        // Transaction to prevent double booking
        const booking = await prisma.$transaction(async (tx) => {
            if (isDynamic) {
                // Check if already booked
                const existing = await tx.interviewBooking.findFirst({
                    where: { startAt, status: "SCHEDULED" }
                });
                if (existing) throw new Error("Slot is no longer available. Please select another.");

                const newSlot = await tx.interviewSlot.create({
                    data: {
                        organiserId,
                        startAt,
                        endAt,
                        duration: 45,
                        timezone: "Europe/London",
                        status: "BOOKED",
                        location: eventLocation,
                        link: teamsMeetingLink
                    }
                });
                finalSlotId = newSlot.id;
            } else {
                const slot = await tx.interviewSlot.findUnique({ where: { id: slotId } });
                if (!slot || slot.status !== "AVAILABLE") throw new Error("Slot is no longer available. Please select another.");

                await tx.interviewSlot.update({
                    where: { id: slotId },
                    data: {
                        status: "BOOKED",
                        location: eventLocation,
                        link: teamsMeetingLink
                    }
                });
            }

            // Update application status
            await tx.jobApplication.update({
                where: { id: applicationId },
                data: { status: "INTERVIEW_BOOKED" }
            });

            // Create booking
            return await tx.interviewBooking.create({
                data: {
                    applicationId,
                    slotId: finalSlotId,
                    status: "SCHEDULED",
                    organiserId,
                    candidateTimezone: "Europe/London",
                    startAt,
                    endAt,
                    timezone: "Europe/London",
                    duration: 45,
                    location: eventLocation,
                    link: teamsMeetingLink,
                    participants: JSON.stringify([app.email]),
                }
            });
        });

        // Enqueue Confirmation Email to Candidate
        const slot = await prisma.interviewSlot.findUnique({ where: { id: finalSlotId } });
        const datetimeStr = format(startAt, "EEEE, MMMM do, yyyy 'at' h:mm a");
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3010";
        const rescheduleLink = `${baseUrl}/candidate/interviews?applicationId=${app.id}`;
        const tpl = generateInterviewBookedTemplate(app.firstName, datetimeStr, slot!.link || slot!.location || "TBC", rescheduleLink, startAt, endAt);
        
        const icsString = generateIcs({
            id: booking.id,
            startAt,
            endAt,
            summary: `Interview: ${app.firstName} ${app.lastName}`,
            location: slot!.location || slot!.link || "",
            organiserName: SITE.name,
            organiserEmail: SITE.email,
            attendeeName: `${app.firstName} ${app.lastName}`,
            attendeeEmail: app.email,
            timezone: slot!.timezone,
        });

        await enqueueEmail({
            toEmail: app.email,
            subject: tpl.subject,
            textBody: tpl.text,
            htmlBody: tpl.html,
            icsAttachment: icsString
        });

        // Outlook notification to the manager/company email with styled Teams join button
        const managerTpl = generateInterviewManagerNotificationTemplate(
            `${app.firstName} ${app.lastName}`,
            app.email,
            app.role,
            datetimeStr,
            teamsMeetingLink,
            startAt,
            endAt
        );
        const notifyEmailAddress = process.env.NOTIFY_EMAIL || SITE.email || "info@carebusiness.com";

        await enqueueEmail({
            toEmail: notifyEmailAddress,
            subject: managerTpl.subject,
            textBody: managerTpl.text,
            htmlBody: managerTpl.html
        });

        return NextResponse.json({ success: true, booking }, { status: 201 });
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 400 });
    }
}
