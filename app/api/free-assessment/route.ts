import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkFormRateLimit } from "@/lib/rate-limit";
import { enqueueEmail } from "@/lib/email";
import { hasStrictSameOrigin } from "@/lib/csrf";
import { createTeamsMeeting, createInPersonAssessmentEvent } from "@/lib/graph";
import { generateFreeAssessmentClientTemplate, generateFreeAssessmentManagerTemplate } from "@/lib/email-templates";
import { generateIcs } from "@/lib/ics";
import { format } from "date-fns";
import { SITE } from "@/lib/constants";

export async function POST(req: NextRequest) {
    if (!hasStrictSameOrigin(req)) {
        return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-nf-client-connection-ip") || "unknown";
    const limit = await checkFormRateLimit(ip);
    if (!limit.allowed) {
        return NextResponse.json(
            { error: "Too many submissions. Please try again later." },
            { status: 429, headers: { "Retry-After": String(Math.ceil((limit.resetAt - Date.now()) / 1000)) } }
        );
    }

    try {
        const body = await req.json();
        const {
            firstName,
            lastName,
            email,
            phone,
            assessmentType = "IN_PERSON_HOME", // "VIRTUAL_TEAMS" | "IN_PERSON_HOME"
            recipient = "Self",
            urgency = "Immediate",
            postcode,
            preferredDate: preferredDateStr,
            message = "",
            website
        } = body;

        // Honeypot spam check
        if (website) {
            return NextResponse.json({ success: true }, { status: 201 });
        }

        if (!firstName || !lastName || !email) {
            return NextResponse.json(
                { error: "First name, last name, and email are required." },
                { status: 400 }
            );
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return NextResponse.json(
                { error: "Please provide a valid email address." },
                { status: 400 }
            );
        }

        let preferredDate: Date;
        if (preferredDateStr) {
            preferredDate = new Date(preferredDateStr);
            if (isNaN(preferredDate.getTime())) {
                preferredDate = new Date(Date.now() + 24 * 60 * 60 * 1000); // Tomorrow fallback
            }
        } else {
            preferredDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
        }

        const endDate = new Date(preferredDate.getTime() + 60 * 60 * 1000); // 1 hour duration
        const modeStr = assessmentType === "VIRTUAL_TEAMS" ? "Virtual Video Consultation (Microsoft Teams)" : "In-Person Home Visit";

        let teamsLink = "";
        let calendarEventId = "";

        // Check if Microsoft Graph credentials are present
        const hasGraphCredentials = process.env.AZURE_TENANT_ID && process.env.AZURE_CLIENT_ID && process.env.AZURE_CLIENT_SECRET;

        if (hasGraphCredentials) {
            try {
                if (assessmentType === "VIRTUAL_TEAMS") {
                    const meetingResult = await createTeamsMeeting({
                        subject: `Care Assessment: ${firstName} ${lastName} (${recipient})`,
                        description: `<p>Care Assessment for <strong>${firstName} ${lastName}</strong></p>
<p><strong>Recipient:</strong> ${recipient}</p>
<p><strong>Urgency:</strong> ${urgency}</p>
<p><strong>Notes:</strong> ${message || "None provided"}</p>`,
                        startAt: preferredDate,
                        endAt: endDate,
                        candidateName: `${firstName} ${lastName}`,
                        candidateEmail: email
                    });

                    teamsLink = meetingResult.teamsLink;
                    calendarEventId = meetingResult.eventId;
                } else {
                    const eventResult = await createInPersonAssessmentEvent({
                        subject: `In-Person Care Assessment: ${firstName} ${lastName}`,
                        description: `<p>In-Person Home Care Assessment for <strong>${firstName} ${lastName}</strong></p>
<p><strong>Recipient:</strong> ${recipient}</p>
<p><strong>Urgency:</strong> ${urgency}</p>
<p><strong>Location / Postcode:</strong> ${postcode || "N/A"}</p>
<p><strong>Notes:</strong> ${message || "None provided"}</p>`,
                        startAt: preferredDate,
                        endAt: endDate,
                        clientName: `${firstName} ${lastName}`,
                        clientEmail: email,
                        locationAddress: postcode ? `Client Home (Postcode: ${postcode})` : "Client Home Address"
                    });

                    calendarEventId = eventResult.eventId;
                }
            } catch (err: any) {
                console.error("Microsoft Graph assessment event creation failed, proceeding with fallback email:", err);
            }
        }

        // Save assessment enquiry in database
        const enquiry = await prisma.contactEnquiry.create({
            data: {
                firstName,
                lastName,
                email,
                phone: phone || null,
                type: "Care Assessment",
                message: message || `Assessment Request for ${recipient} (${modeStr})`,
                assessmentType,
                recipient,
                urgency,
                postcode: postcode || null,
                preferredDate,
                teamsLink: teamsLink || null,
                calendarEventId: calendarEventId || null,
                status: "new"
            }
        });

        const datetimeStr = format(preferredDate, "EEEE, MMMM do, yyyy 'at' h:mm a");

        // 1. Enqueue Client Confirmation Email with .ics Calendar Attachment
        const clientTpl = generateFreeAssessmentClientTemplate(`${firstName} ${lastName}`, modeStr, datetimeStr, teamsLink, postcode, preferredDate, endDate);
        const icsString = generateIcs({
            id: enquiry.id,
            startAt: preferredDate,
            endAt: endDate,
            summary: `Care Assessment with ${SITE.name}`,
            location: teamsLink || postcode || SITE.name,
            organiserName: SITE.name,
            organiserEmail: SITE.email,
            attendeeName: `${firstName} ${lastName}`,
            attendeeEmail: email
        });

        await enqueueEmail({
            toEmail: email,
            subject: clientTpl.subject,
            textBody: clientTpl.text,
            htmlBody: clientTpl.html,
            icsAttachment: icsString
        });

        // 2. Enqueue Manager Notification Email
        const notifyEmail = process.env.NOTIFY_EMAIL || SITE.email || "info@carebusiness.com";
        const managerTpl = generateFreeAssessmentManagerTemplate(
            `${firstName} ${lastName}`,
            email,
            phone,
            modeStr,
            recipient,
            urgency,
            postcode,
            datetimeStr,
            message || "No message provided.",
            teamsLink
        );

        await enqueueEmail({
            toEmail: notifyEmail,
            subject: managerTpl.subject,
            textBody: managerTpl.text,
            htmlBody: managerTpl.html
        });

        return NextResponse.json(
            {
                success: true,
                id: enquiry.id,
                teamsLink,
                preferredDate: preferredDate.toISOString(),
                modeStr
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Free assessment submission error:", error);
        return NextResponse.json(
            { error: "Failed to process assessment request. Please try again." },
            { status: 500 }
        );
    }
}
