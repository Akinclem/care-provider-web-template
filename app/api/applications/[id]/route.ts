import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";
import { deletePrivateCv } from "@/lib/private-storage";
import { APPLICATION_STATUSES, LifecycleError, transitionApplication, type ApplicationLifecycleStatus } from "@/lib/recruitment-lifecycle";
import crypto from "crypto";
import { enqueueEmail } from "@/lib/email";
import { generateShortlistedTemplate, generateRejectedTemplate, generateOfferedTemplate, generateInterviewInviteTemplate, generateInterviewBookedTemplate } from "@/lib/email-templates";
import { format } from "date-fns";
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES);
    if (auth.response) return auth.response;
    try {
        const { id } = await params;
        const application = await prisma.jobApplication.findUnique({
            where: { id },
        });
        if (!application) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }
        return NextResponse.json(application);
    } catch {
        return NextResponse.json(
            { error: "Failed to fetch application." },
            { status: 500 }
        );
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
        const { status, expectedStatus, reasonCode, reasonText, idempotencyKey, metadata, interviewDate, interviewNotes, adminNotes } = body;
        let application;
        if (status !== undefined) {
            if (!APPLICATION_STATUSES.includes(status) || !APPLICATION_STATUSES.includes(expectedStatus) ||
                typeof reasonCode !== "string" || typeof idempotencyKey !== "string" ||
                (metadata !== undefined && (!metadata || typeof metadata !== "object" || Array.isArray(metadata)))) {
                return NextResponse.json({ error: "Valid lifecycle status and transition metadata are required." }, { status: 400 });
            }
            const requestId = req.headers.get("x-request-id") || crypto.randomUUID();
            
            let actualReasonCode = reasonCode;
            let updatedMetadata = { ...(metadata || {}), decisionMakerId: auth.user.id, decisionAt: new Date().toISOString() };
            
            if (expectedStatus === "OFFERED" && status === "REJECTED") {
                const latestOffer = await prisma.offer.findFirst({
                    where: { applicationId: id },
                    orderBy: { createdAt: "desc" }
                });
                if (latestOffer) {
                    updatedMetadata.offerId = latestOffer.id;
                }
                if (reasonCode === "HUMAN_REJECTION") {
                    actualReasonCode = "OFFER_WITHDRAWN";
                }
            }

            application = await transitionApplication(prisma, {
                applicationId: id,
                expectedFrom: expectedStatus as ApplicationLifecycleStatus,
                to: status as ApplicationLifecycleStatus,
                actorType: "ADMIN",
                actorId: auth.user.id,
                actorRole: auth.user.role,
                occurredAt: new Date(),
                reasonCode: actualReasonCode,
                reasonText: typeof reasonText === "string" ? reasonText : undefined,
                source: "PORTAL",
                requestId,
                correlationId: requestId,
                idempotencyKey,
                metadata: updatedMetadata,
            });

            // Trigger Email Notifications
            if (status === "SHORTLISTED") {
                const tpl = generateShortlistedTemplate(application.firstName);
                await enqueueEmail({ toEmail: application.email, subject: tpl.subject, htmlBody: tpl.html, textBody: tpl.text });
            } else if (status === "REJECTED") {
                const tpl = generateRejectedTemplate(application.firstName);
                await enqueueEmail({ toEmail: application.email, subject: tpl.subject, htmlBody: tpl.html, textBody: tpl.text });
            } else if (status === "INTERVIEW_INVITED") {
                const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3010";
                const link = `${baseUrl}/candidate/interviews?applicationId=${application.id}`;
                const tpl = generateInterviewInviteTemplate(application.firstName, link);
                await enqueueEmail({ toEmail: application.email, subject: tpl.subject, htmlBody: tpl.html, textBody: tpl.text });
            } else if (status === "INTERVIEW_BOOKED") {
                const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3010";
                const link = `${baseUrl}/candidate/interviews?applicationId=${application.id}`;
                const datetimeStr = application.interviewDate ? format(new Date(application.interviewDate), "EEEE, MMMM do, yyyy 'at' h:mm a") : "TBC";
                const tpl = generateInterviewBookedTemplate(application.firstName, datetimeStr, "TBC", link);
                await enqueueEmail({ toEmail: application.email, subject: tpl.subject, htmlBody: tpl.html, textBody: tpl.text });
            }

        } else {
            application = await prisma.jobApplication.findUnique({ where: { id } });
            if (!application) return NextResponse.json({ error: "Not found" }, { status: 404 });
        }

        if (interviewDate !== undefined || interviewNotes !== undefined || adminNotes !== undefined) {
            application = await prisma.jobApplication.update({
                where: { id },
                data: {
                    ...(interviewDate !== undefined && { interviewDate: interviewDate ? new Date(interviewDate) : null }),
                    ...(interviewNotes !== undefined && { interviewNotes: typeof interviewNotes === "string" ? interviewNotes.slice(0, 5000) : null }),
                    ...(adminNotes !== undefined && { adminNotes: typeof adminNotes === "string" ? adminNotes.slice(0, 5000) : null }),
                },
            });
        }

        return NextResponse.json(application);
    } catch (error) {
        if (error instanceof LifecycleError) {
            const status = error.code === "NOT_FOUND" ? 404 : error.code === "CONFLICT" ? 409 : 400;
            return NextResponse.json({ error: error.message }, { status });
        }
        return NextResponse.json(
            { error: "Failed to update application." },
            { status: 500 }
        );
    }
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const auth = await requirePortal(req, ["SUPER_ADMIN"], true);
    if (auth.response) return auth.response;

    try {
        const { id } = await params;
        const app = await prisma.jobApplication.findUnique({
            where: { id },
            include: {
                staff: {
                    include: {
                        documents: true
                    }
                }
            }
        });

        if (!app) {
            return NextResponse.json({ error: "Application not found" }, { status: 404 });
        }

        // 1. Delete associated Staff documents from disk/storage
        if (app.staff) {
            for (const doc of app.staff.documents) {
                if (doc.filePath) {
                    await deletePrivateCv(doc.filePath).catch(console.error);
                }
            }
            // Delete Staff record (will cascade delete OnboardingTask and StaffDocument)
            await prisma.staff.delete({
                where: { id: app.staff.id }
            });
        }

        // 2. Delete CV from storage if it exists
        if (app.cvFilePath) {
            await deletePrivateCv(app.cvFilePath).catch(console.error);
        }

        // 3. Delete DB dependencies of JobApplication that have onDelete: Restrict
        // Delete human recruitment decisions
        await prisma.humanRecruitmentDecision.deleteMany({
            where: { applicationId: id }
        });

        // Delete application transitions
        await prisma.applicationTransition.deleteMany({
            where: { applicationId: id }
        });

        // Delete audit events
        await prisma.recruitmentAuditEvent.deleteMany({
            where: { applicationId: id }
        });

        // Delete reference requests
        await prisma.referenceRequest.deleteMany({
            where: { applicationId: id }
        });

        // Delete interview bookings
        await prisma.interviewBooking.deleteMany({
            where: { applicationId: id }
        });

        // Delete offers
        await prisma.offer.deleteMany({
            where: { applicationId: id }
        });

        // 4. Finally, delete the application itself
        await prisma.jobApplication.delete({
            where: { id }
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("[applications] hard delete failed:", error);
        return NextResponse.json({ error: "Failed to delete candidate data: " + error.message }, { status: 500 });
    }
}
