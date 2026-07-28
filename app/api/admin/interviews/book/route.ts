import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePortal } from "@/lib/security";
import { enqueueEmail } from "@/lib/email";
import { generateInterviewBookedTemplate } from "@/lib/email-templates";
import { generateIcs } from "@/lib/ics";
import { format } from "date-fns";
import { SITE } from "@/lib/constants";

export async function POST(req: NextRequest) {
    const auth = await requirePortal(req, ["SUPER_ADMIN", "SERVICE_MANAGER"], true);
    if (auth.response) return auth.response;

    try {
        const body = await req.json();
        const { applicationId, slotId, participants } = body;

        if (!applicationId || !slotId) {
            return NextResponse.json({ error: "applicationId and slotId are required" }, { status: 400 });
        }

        const app = await prisma.jobApplication.findUnique({ where: { id: applicationId } });
        if (!app) return NextResponse.json({ error: "Application not found" }, { status: 404 });

        // Transaction to prevent double booking
        const booking = await prisma.$transaction(async (tx) => {
            const slot = await tx.interviewSlot.findUnique({ where: { id: slotId } });
            if (!slot) throw new Error("Slot not found");
            if (slot.status !== "AVAILABLE") throw new Error("Slot is no longer available");

            // Mark slot as booked
            await tx.interviewSlot.update({
                where: { id: slotId },
                data: { status: "BOOKED" }
            });

            // Update application status
            await tx.jobApplication.update({
                where: { id: applicationId },
                data: { status: "INTERVIEW_BOOKED" }
            });

            // Create booking
            return await tx.interviewBooking.create({
                data: {
                    applicationId,
                    slotId,
                    status: "SCHEDULED",
                    organiserId: auth.user.id,
                    candidateTimezone: "Europe/London",
                    startAt: slot.startAt,
                    endAt: slot.endAt,
                    timezone: slot.timezone,
                    duration: slot.duration,
                    location: slot.location,
                    link: slot.link,
                    participants: JSON.stringify(participants || []),
                }
            });
        });

        // Enqueue Email
        const slot = await prisma.interviewSlot.findUnique({ where: { id: slotId } });
        const datetimeStr = format(slot!.startAt, "EEEE, MMMM do, yyyy 'at' h:mm a");
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3010";
        const rescheduleLink = `${baseUrl}/candidate/interviews?applicationId=${app.id}`;
        const tpl = generateInterviewBookedTemplate(app.firstName, datetimeStr, slot!.link || slot!.location || "TBC", rescheduleLink);
        
        const icsString = generateIcs({
            id: booking.id,
            startAt: slot!.startAt,
            endAt: slot!.endAt,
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

        return NextResponse.json(booking, { status: 201 });
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
