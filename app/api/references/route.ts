import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createReferenceToken } from "@/lib/references";
import { sendReferenceRequestEmail } from "@/lib/email";

/**
 * GET /api/references — List all reference requests (admin only, protected by middleware)
 * POST /api/references — Create reference request(s) for an application and send emails
 */

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const applicationId = searchParams.get("applicationId");

        const where = applicationId ? { applicationId } : {};
        const refs = await prisma.referenceRequest.findMany({
            where,
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json(refs);
    } catch {
        return NextResponse.json({ error: "Failed to fetch references." }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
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
            const { token, expiresAt } = createReferenceToken(`${applicationId}-${Date.now()}`);

            const refReq = await prisma.referenceRequest.create({
                data: {
                    applicationId,
                    applicantName,
                    applicantRole,
                    refereeName: referee.name,
                    refereeEmail: referee.email,
                    refereePhone: referee.phone || null,
                    refereeOrg: referee.organisation,
                    refereeRelation: referee.relationship,
                    isEmployer: referee.isEmployer,
                    token,
                    expiresAt,
                    sentAt: new Date(),
                    status: "sent",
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
            } catch (emailError) {
                console.error("[References] Email send failed for", referee.email, emailError);
                // Mark as pending if email fails — admin can resend
                await prisma.referenceRequest.update({
                    where: { id: refReq.id },
                    data: { status: "pending", sentAt: null },
                });
            }

            created.push(refReq);
        }

        return NextResponse.json(created, { status: 201 });
    } catch {
        return NextResponse.json({ error: "Failed to create reference request." }, { status: 500 });
    }
}
