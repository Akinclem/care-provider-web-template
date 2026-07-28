import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendReferenceReminderEmail } from "@/lib/email";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";
import { createReferenceToken } from "@/lib/references";

/**
 * POST /api/references/remind — Send reminder emails for pending/sent references.
 * Call this from a cron job or manual admin action.
 * Auto-expires references past their expiresAt date.
 */

export async function POST(req: NextRequest) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES, true);
    if (auth.response) return auth.response;
    try {
        const now = new Date();

        // 1. Expire overdue references
        await prisma.referenceRequest.updateMany({
            where: {
                status: { in: ["PENDING", "SENT", "OPENED"] },
                expiresAt: { lt: now },
            },
            data: { status: "EXPIRED", tokenRevokedAt: now, tokenRevokedReason: "EXPIRED" },
        });

        // 2. Find references that are sent/opened and due for a reminder
        // Remind at day 3 and day 7 (max 2 reminders)
        const pendingRefs = await prisma.referenceRequest.findMany({
            where: {
                status: { in: ["SENT", "OPENED"] },
                reminderCount: { lt: 2 },
                expiresAt: { gt: now },
            },
        });

        let remindersSent = 0;

        for (const ref of pendingRefs) {
            if (!ref.sentAt) continue;

            const daysSinceSent = Math.floor(
                (now.getTime() - ref.sentAt.getTime()) / (1000 * 60 * 60 * 24)
            );

            // Send reminder at day 3 (first) and day 7 (second)
            const shouldRemind =
                (ref.reminderCount === 0 && daysSinceSent >= 3) ||
                (ref.reminderCount === 1 && daysSinceSent >= 7);

            if (shouldRemind) {
                const issued = createReferenceToken(ref.id);
                const daysRemaining = Math.max(
                    0,
                    Math.ceil((ref.expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
                );

                try {
                    await sendReferenceReminderEmail({
                        refereeName: ref.refereeName,
                        refereeEmail: ref.refereeEmail,
                        applicantName: ref.applicantName,
                        applicantRole: ref.applicantRole,
                        token: issued.token,
                        daysRemaining,
                    });

                    await prisma.referenceRequest.update({
                        where: { id: ref.id },
                        data: {
                            reminderSentAt: now,
                            reminderCount: { increment: 1 },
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

                    remindersSent++;
                } catch {
                    console.error("[Remind] Delivery failed for reference", ref.id);
                }
            }
        }

        return NextResponse.json({
            success: true,
            remindersSent,
            message: `Processed ${pendingRefs.length} pending references, sent ${remindersSent} reminders.`,
        });
    } catch {
        return NextResponse.json({ error: "Failed to process reminders." }, { status: 500 });
    }
}
