import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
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
