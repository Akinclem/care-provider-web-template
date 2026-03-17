import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendReferenceReminderEmail } from "@/lib/email";

const CRON_SECRET = process.env.CRON_SECRET;
const MAX_REMINDERS = 3;
const REMINDER_INTERVAL_DAYS = 3;

function isAuthorized(req: NextRequest): boolean {
    // Allow localhost calls without auth
    const host = req.headers.get("host") || "";
    if (host.startsWith("localhost") || host.startsWith("127.0.0.1")) {
        return true;
    }

    // Check Bearer token
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace("Bearer ", "");
    return !!CRON_SECRET && token === CRON_SECRET;
}

export async function GET(req: NextRequest) {
    if (!isAuthorized(req)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const now = new Date();
    const threeDaysAgo = new Date(now.getTime() - REMINDER_INTERVAL_DAYS * 24 * 60 * 60 * 1000);
    const errors: string[] = [];
    let reminded = 0;
    let expired = 0;

    try {
        // First, expire any past-due requests
        const expireResult = await prisma.referenceRequest.updateMany({
            where: {
                status: { in: ["pending", "sent"] },
                expiresAt: { lt: now },
            },
            data: { status: "expired" },
        });
        expired = expireResult.count;

        // Find requests that need a reminder
        const needsReminder = await prisma.referenceRequest.findMany({
            where: {
                status: { in: ["pending", "sent"] },
                expiresAt: { gt: now },
                reminderCount: { lt: MAX_REMINDERS },
                OR: [
                    { reminderSentAt: null },
                    { reminderSentAt: { lt: threeDaysAgo } },
                ],
            },
        });

        for (const request of needsReminder) {
            try {
                const daysRemaining = Math.ceil(
                    (request.expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
                );

                await sendReferenceReminderEmail({
                    refereeName: request.refereeName,
                    refereeEmail: request.refereeEmail,
                    applicantName: request.applicantName,
                    applicantRole: request.applicantRole,
                    token: request.token,
                    daysRemaining,
                });

                await prisma.referenceRequest.update({
                    where: { id: request.id },
                    data: {
                        reminderSentAt: now,
                        reminderCount: request.reminderCount + 1,
                    },
                });

                reminded++;
            } catch (err) {
                const msg = err instanceof Error ? err.message : String(err);
                errors.push(`Failed to remind ${request.refereeEmail}: ${msg}`);
                console.error(`[Cron] Reminder failed for ${request.id}:`, err);
            }
        }

        return NextResponse.json({
            processed: needsReminder.length,
            reminded,
            expired,
            errors,
        });
    } catch (err) {
        console.error("[Cron] Reference reminders failed:", err);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
