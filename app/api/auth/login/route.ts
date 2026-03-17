import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, setSessionCookie } from "@/lib/auth";

export async function POST(req: NextRequest) {
    try {
        const { password } = await req.json();
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!adminPassword) {
            return NextResponse.json(
                { error: "Admin password not configured." },
                { status: 500 }
            );
        }

        if (password !== adminPassword) {
            return NextResponse.json(
                { error: "Invalid password." },
                { status: 401 }
            );
        }

        const token = createSessionToken();
        setSessionCookie(token);

        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json(
            { error: "Login failed." },
            { status: 500 }
        );
    }
}
