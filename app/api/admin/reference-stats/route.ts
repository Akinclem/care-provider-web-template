import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";

export async function GET(req: NextRequest) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES);
    if (auth.response) return auth.response;
    try {
        const now = new Date();
        const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);

        const [pending, sent, completed, expired, overdue] = await Promise.all([
            prisma.referenceRequest.count({ where: { status: "PENDING" } }),
            prisma.referenceRequest.count({ where: { status: "SENT" } }),
            prisma.referenceRequest.count({ where: { status: "COMPLETED" } }),
            prisma.referenceRequest.count({ where: { status: "EXPIRED" } }),
            // Overdue: pending with 0 reminders and sent more than 3 days ago
            prisma.referenceRequest.count({
                where: {
                    status: { in: ["PENDING", "SENT", "OPENED"] },
                    reminderCount: 0,
                    sentAt: { lt: threeDaysAgo },
                },
            }),
        ]);

        return NextResponse.json({
            pending,
            sent,
            completed,
            expired,
            overdue,
            total: pending + sent + completed + expired,
        });
    } catch (err) {
        console.error("[Admin] Reference stats failed:", err);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
