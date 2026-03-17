import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    try {
        const now = new Date();
        const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);

        const [pending, sent, completed, expired, overdue] = await Promise.all([
            prisma.referenceRequest.count({ where: { status: "pending" } }),
            prisma.referenceRequest.count({ where: { status: "sent" } }),
            prisma.referenceRequest.count({ where: { status: "completed" } }),
            prisma.referenceRequest.count({ where: { status: "expired" } }),
            // Overdue: pending with 0 reminders and sent more than 3 days ago
            prisma.referenceRequest.count({
                where: {
                    status: { in: ["pending", "sent"] },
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
