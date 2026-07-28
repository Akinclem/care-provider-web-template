import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkFormRateLimit } from "@/lib/rate-limit";
import { sendContactNotificationEmail } from "@/lib/email";
import { hasStrictSameOrigin } from "@/lib/csrf";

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
        const { firstName, lastName, email, phone, type, message, website } = body;

        // Honeypot spam check
        if (website) {
            return NextResponse.json({ success: true }, { status: 201 });
        }

        if (!firstName || !lastName || !email || !message) {
            return NextResponse.json(
                { error: "First name, last name, email, and message are required." },
                { status: 400 }
            );
        }

        // Basic email format validation
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return NextResponse.json(
                { error: "Please provide a valid email address." },
                { status: 400 }
            );
        }

        const enquiry = await prisma.contactEnquiry.create({
            data: {
                firstName,
                lastName,
                email,
                phone: phone || null,
                type: type || "General enquiry",
                message,
            },
        });

        // Send notification email to the business (non-blocking)
        sendContactNotificationEmail({
            firstName,
            lastName,
            email,
            phone: phone || undefined,
            type: type || "General enquiry",
            message,
        }).catch((err) => console.error("[Email] Contact notification failed:", err));

        return NextResponse.json(
            { success: true, id: enquiry.id },
            { status: 201 }
        );
    } catch (error) {
        console.error("Contact form error:", error);
        return NextResponse.json(
            { error: "Failed to submit enquiry. Please try again." },
            { status: 500 }
        );
    }
}
