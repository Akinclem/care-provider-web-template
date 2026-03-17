import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendReferenceReminderEmail } from "@/lib/email";

/**
 * POST /api/references/remind — Send reminder emails for pending/sent references.
 * Call this from a cron job or manual admin action.
 * Auto-expires references past their expiresAt date.
 */

export async function POST() {
    try {
        const now = new Date();

        // 1. Expire overdue references
        await prisma.referenceRequest.updateMany({
            where: {
                status: { in: ["pending", "sent", "opened"] },
                expiresAt: { lt: now },
            },
            data: { status: "expired" },
        });

        // 2. Find references that are sent/opened and due for a reminder
        // Remind at day 3 and day 7 (max 2 reminders)
        const pendingRefs = await prisma.referenceRequest.findMany({
            where: {
                status: { in: ["sent", "opened"] },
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
                        token: ref.token,
                        daysRemaining,
                    });

                    await prisma.referenceRequest.update({
                        where: { id: ref.id },
                        data: {
                            reminderSentAt: now,
                            reminderCount: { increment: 1 },
                        },
                    });

                    remindersSent++;
                } catch (emailError) {
                    console.error("[Remind] Failed to send reminder to", ref.refereeEmail, emailError);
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
