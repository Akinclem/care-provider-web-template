import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendReferenceRequestEmail } from "@/lib/email";

/**
 * GET /api/references/[id] — Get a single reference request
 * PATCH /api/references/[id] — Update status (e.g. resend email)
 * DELETE /api/references/[id] — Delete a reference request
 */

export async function GET(
    _req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const ref = await prisma.referenceRequest.findUnique({
            where: { id: params.id },
        });
        if (!ref) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }
        return NextResponse.json(ref);
    } catch {
        return NextResponse.json({ error: "Failed to fetch reference." }, { status: 500 });
    }
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await req.json();
        const { action } = body as { action: string };

        const ref = await prisma.referenceRequest.findUnique({
            where: { id: params.id },
        });
        if (!ref) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }

        if (action === "resend") {
            // Resend the email
            await sendReferenceRequestEmail({
                refereeName: ref.refereeName,
                refereeEmail: ref.refereeEmail,
                applicantName: ref.applicantName,
                applicantRole: ref.applicantRole,
                refereeOrg: ref.refereeOrg,
                token: ref.token,
            });

            const updated = await prisma.referenceRequest.update({
                where: { id: params.id },
                data: {
                    status: "sent",
                    sentAt: new Date(),
                    reminderSentAt: new Date(),
                    reminderCount: { increment: 1 },
                },
            });
            return NextResponse.json(updated);
        }

        return NextResponse.json({ error: "Unknown action." }, { status: 400 });
    } catch {
        return NextResponse.json({ error: "Failed to update reference." }, { status: 500 });
    }
}

export async function DELETE(
    _req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        await prisma.referenceRequest.delete({
            where: { id: params.id },
        });
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json({ error: "Failed to delete reference." }, { status: 500 });
    }
}
