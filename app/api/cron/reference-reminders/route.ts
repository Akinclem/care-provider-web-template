import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendReferenceReminderEmail } from "@/lib/email";
import { verifySystemJob } from "@/lib/security";
import { createReferenceToken } from "@/lib/references";

const MAX_REMINDERS = 3;
const REMINDER_INTERVAL_DAYS = 3;

export async function GET(req: NextRequest) {
    if (!verifySystemJob(req, "reference-reminders")) {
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
                status: { in: ["PENDING", "SENT", "OPENED"] },
                expiresAt: { lt: now },
            },
            data: { status: "EXPIRED", tokenRevokedAt: now, tokenRevokedReason: "EXPIRED" },
        });
        expired = expireResult.count;

        // Find requests that need a reminder
        const needsReminder = await prisma.referenceRequest.findMany({
            where: {
                status: { in: ["PENDING", "SENT", "OPENED"] },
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
                const issued = createReferenceToken(request.id);
                const daysRemaining = Math.ceil(
                    (request.expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
                );

                await sendReferenceReminderEmail({
                    refereeName: request.refereeName,
                    refereeEmail: request.refereeEmail,
                    applicantName: request.applicantName,
                    applicantRole: request.applicantRole,
                    token: issued.token,
                    daysRemaining,
                });

                await prisma.referenceRequest.update({
                    where: { id: request.id },
                    data: {
                        reminderSentAt: now,
                        reminderCount: request.reminderCount + 1,
                        tokenDigest: issued.tokenDigest,
                        tokenJti: issued.tokenJti,
                        tokenIssuedAt: issued.issuedAt,
                        tokenVersion: { increment: 1 },
                        tokenRevokedAt: null,
                        tokenConsumedAt: null,
                        tokenRevokedReason: null,
                        expiresAt: issued.expiresAt,
                    },
                });

                reminded++;
            } catch {
                errors.push(`Failed to remind reference ${request.id}`);
                console.error(`[Cron] Reminder failed for ${request.id}`);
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
