import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ALL_PORTAL_ROLES, requirePortal } from "@/lib/security";

export async function POST(req: NextRequest) {
    const auth = await requirePortal(req, ALL_PORTAL_ROLES, true);
    if (auth.response) return auth.response;
    const user = auth.user;

    try {
        await prisma.adminUser.update({
            where: { id: user.id },
            data: { updatedAt: new Date(Math.max(Date.now(), user.sessionIssuedAt)) },
        });
    } catch {
        return NextResponse.json({ error: "Logout could not be completed." }, { status: 503 });
    }

    await clearSessionCookie();

    try {
        // Log out audit
        const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
        await prisma.auditLog.create({
            data: {
                userId: user.id,
                userName: user.name,
                userRole: user.role,
                action: "logout",
                entityType: "AdminUser",
                entityId: user.id,
                ipAddress: ip,
            },
        });
    } catch {
        console.error("[logout] Audit write failed");
    }

    return NextResponse.json({ success: true });
}
