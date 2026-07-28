import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createReferenceToken } from "@/lib/references";
import { sendReferenceRequestEmail } from "@/lib/email";
import crypto from "crypto";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";

/**
 * GET /api/references — List all reference requests (admin only, protected by middleware)
 * POST /api/references — Create reference request(s) for an application and send emails
 */

export async function GET(req: NextRequest) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES);
    if (auth.response) return auth.response;
    try {
        const { searchParams } = new URL(req.url);
        const applicationId = searchParams.get("applicationId");

        const where = applicationId ? { applicationId } : {};
        const refs = await prisma.referenceRequest.findMany({
            where,
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json(refs.map(({ tokenDigest: _tokenDigest, tokenJti: _tokenJti, ...ref }) => ref));
    } catch {
        return NextResponse.json({ error: "Failed to fetch references." }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES, true);
    if (auth.response) return auth.response;
    try {
        const body = await req.json();
        const { applicationId, referees } = body as {
            applicationId: string;
            referees: Array<{
                name: string;
                email: string;
                phone?: string;
                organisation: string;
                relationship: string;
                isEmployer: boolean;
            }>;
        };

        if (!applicationId || !referees?.length) {
            return NextResponse.json({ error: "applicationId and referees are required." }, { status: 400 });
        }

        // Fetch the application to get applicant details
        const application = await prisma.jobApplication.findUnique({
            where: { id: applicationId },
        });
        if (!application) {
            return NextResponse.json({ error: "Application not found." }, { status: 404 });
        }

        const applicantName = `${application.firstName} ${application.lastName}`;
        const applicantRole = application.role;

        const created = [];

        for (const referee of referees) {
            const id = crypto.randomUUID();
            const { token, tokenDigest, tokenJti, issuedAt, expiresAt } = createReferenceToken(id);

            const refReq = await prisma.referenceRequest.create({
                data: {
                    id,
                    applicationId,
                    applicantName,
                    applicantRole,
                    refereeName: referee.name,
                    refereeEmail: referee.email,
                    refereePhone: referee.phone || null,
                    refereeOrg: referee.organisation,
                    refereeRelation: referee.relationship,
                    isEmployer: referee.isEmployer,
                    tokenDigest,
                    tokenJti,
                    tokenIssuedAt: issuedAt,
                    expiresAt,
                    sentAt: new Date(),
                    status: "SENT",
                },
            });

            // Send email
            try {
                await sendReferenceRequestEmail({
                    refereeName: referee.name,
                    refereeEmail: referee.email,
                    applicantName,
                    applicantRole,
                    refereeOrg: referee.organisation,
                    token,
                });
            } catch {
                console.error("[References] Delivery failed for reference", refReq.id);
                // Mark as pending if email fails — admin can resend
                await prisma.referenceRequest.update({
                    where: { id: refReq.id },
                    data: { status: "PENDING", sentAt: null },
                });
            }

            const { tokenDigest: _tokenDigest, tokenJti: _tokenJti, ...safeReference } = refReq;
            created.push(safeReference);
        }

        return NextResponse.json(created, { status: 201 });
    } catch {
        return NextResponse.json({ error: "Failed to create reference request." }, { status: 500 });
    }
}
