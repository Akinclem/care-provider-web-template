import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendReferenceRequestEmail } from "@/lib/email";
import { createReferenceToken } from "@/lib/references";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";

/**
 * GET /api/references/[id] — Get a single reference request
 * PATCH /api/references/[id] — Update status (e.g. resend email)
 * DELETE /api/references/[id] — Delete a reference request
 */

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES);
    if (auth.response) return auth.response;
    try {
        const { id } = await params;
        const ref = await prisma.referenceRequest.findUnique({
            where: { id },
        });
        if (!ref) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }
        const { tokenDigest: _tokenDigest, tokenJti: _tokenJti, ...safeReference } = ref;
        return NextResponse.json(safeReference);
    } catch {
        return NextResponse.json({ error: "Failed to fetch reference." }, { status: 500 });
    }
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES, true);
    if (auth.response) return auth.response;
    try {
        const { id } = await params;
        const body = await req.json();
        const { action } = body as { action: string };

        const ref = await prisma.referenceRequest.findUnique({
            where: { id },
        });
        if (!ref) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }

        if (action === "resend") {
            const issued = createReferenceToken(ref.id);
            // Resend the email
            await sendReferenceRequestEmail({
                refereeName: ref.refereeName,
                refereeEmail: ref.refereeEmail,
                applicantName: ref.applicantName,
                applicantRole: ref.applicantRole,
                refereeOrg: ref.refereeOrg,
                token: issued.token,
            });

            const updated = await prisma.referenceRequest.update({
                where: { id },
                data: {
                    status: "SENT",
                    sentAt: new Date(),
                    reminderSentAt: new Date(),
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
            return NextResponse.json(updated);
        }

        return NextResponse.json({ error: "Unknown action." }, { status: 400 });
    } catch {
        return NextResponse.json({ error: "Failed to update reference." }, { status: 500 });
    }
}

export async function DELETE(
    _req: NextRequest,
    _context: { params: Promise<{ id: string }> }
) {
    return NextResponse.json({ error: "Hard deletion is not available through this endpoint." }, { status: 405, headers: { Allow: "GET, PATCH" } });
}
