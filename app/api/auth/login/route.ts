import { NextRequest, NextResponse } from "next/server";
import { createSessionToken, setSessionCookie } from "@/lib/auth";
import { checkLoginRateLimit } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { hasStrictSameOrigin } from "@/lib/csrf";
import bcrypt from "bcryptjs";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
    if (!hasStrictSameOrigin(req)) {
        return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

    try {
        // Rate limit by IP
        const limit = await checkLoginRateLimit(ip);
        if (!limit.allowed) {
            return NextResponse.json(
                { error: "Too many login attempts. Please try again later." },
                { status: 429, headers: { "Retry-After": String(Math.ceil((limit.resetAt - Date.now()) / 1000)) } }
            );
        }

        const { email, password } = await req.json();

        if (!email || !password) {
            return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
        }

        // ── Try database login ──────────────────────────────────────────
        let dbUser: { id: string; name: string; role: string; active: boolean; passwordHash: string } | null = null;
        try {
            dbUser = await prisma.adminUser.findUnique({ where: { email: String(email).trim().toLowerCase() } });
        } catch (err: any) {
            console.error("[login] DB lookup failed");
            return NextResponse.json({ error: "Login failed. Please try again." }, { status: 503 });
        }

        if (!dbUser) {
            return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
        }

        // ── Normal DB-backed login ──────────────────────────────────────
        if (!dbUser.active) {
            return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
        }

        const isValid = await bcrypt.compare(password, dbUser.passwordHash);
        if (!isValid) {
            return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
        }

        // Update last login before issuing the token so updatedAt is the revocation boundary.
        let sessionBoundary: Date;
        try {
            const updated = await prisma.adminUser.update({
                where: { id: dbUser.id },
                data: { lastLoginAt: new Date() },
                select: { updatedAt: true },
            });
            sessionBoundary = updated.updatedAt;
        } catch {
            return NextResponse.json({ error: "Login failed. Please try again." }, { status: 503 });
        }

        const user = { id: dbUser.id, role: dbUser.role, name: dbUser.name };

        let token: string;
        try {
            token = createSessionToken(user, dbUser.passwordHash, Math.max(Date.now(), sessionBoundary.getTime() + 1));
        } catch (tokenErr: any) {
            console.error("[login] Token creation failed (check ADMIN_SESSION_SECRET):", tokenErr?.message);
            return NextResponse.json({ error: "Server configuration error. Contact support." }, { status: 500 });
        }

        await setSessionCookie(token);

        // Audit log — non-fatal
        try {
            await prisma.auditLog.create({
                data: {
                    userId: dbUser.id,
                    userName: dbUser.name,
                    userRole: dbUser.role,
                    action: "login",
                    entityType: "AdminUser",
                    entityId: dbUser.id,
                    ipAddress: ip,
                },
            });
        } catch (auditErr) {
            console.error("[login] Audit log failed (non-fatal):", auditErr);
        }

        return NextResponse.json({ success: true, user });

    } catch (e: any) {
        console.error("[login] Unexpected error:", e?.message || e);
        return NextResponse.json({ error: "Login failed. Please try again." }, { status: 500 });
    }
}
