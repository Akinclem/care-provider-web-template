import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";
import { createOfferToken } from "@/lib/offers";
import { sendJobOfferEmail } from "@/lib/email";
import { transitionApplication } from "@/lib/recruitment-lifecycle";
import crypto from "crypto";

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES, true);
    if (auth.response) return auth.response;

    try {
        const { id } = await params;
        const body = await req.json();
        const { 
            role, 
            rate, 
            contractType, 
            contractDuration,
            weeklyHours, 
            startDate, 
            holidayEntitlement,
            accruedLeave,
            terms 
        } = body;

        if (!role || !rate || !contractType || !startDate) {
            return NextResponse.json({ error: "Missing required offer terms" }, { status: 400 });
        }

        const application = await prisma.jobApplication.findUnique({
            where: { id },
        });

        if (!application) {
            return NextResponse.json({ error: "Application not found" }, { status: 404 });
        }

        // Determine current version
        const existingOffers = await prisma.offer.count({ where: { applicationId: id } });
        const termsVersion = existingOffers + 1;

        const termsSnapshot = {
            role,
            rate,
            contractType,
            contractDuration: contractDuration || "Not Applicable",
            weeklyHours: weeklyHours || application.weeklyHours || "",
            startDate,
            holidayEntitlement: holidayEntitlement || "5.6 weeks per full holiday year",
            accruedLeave: accruedLeave || "Holiday entitlement is calculated in accordance with statutory requirements.",
            additionalTerms: terms || ""
        };

        const offer = await prisma.$transaction(async (tx) => {
            // Create Offer
            const newOffer = await tx.offer.create({
                data: {
                    applicationId: id,
                    status: "ISSUED",
                    termsVersion,
                    termsSnapshot,
                    approvedById: auth.user.id,
                    approvedAt: new Date(),
                    issuedAt: new Date(),
                    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
                }
            });

            // Transition application to OFFERED if not already
            if (application.status !== "OFFERED") {
                const requestId = req.headers.get("x-request-id") || crypto.randomUUID();
                await transitionApplication(tx as any, {
                    applicationId: id,
                    expectedFrom: application.status,
                    to: "OFFERED",
                    actorType: "ADMIN",
                    actorId: auth.user.id,
                    actorRole: auth.user.role,
                    occurredAt: new Date(),
                    reasonCode: "OFFER_EXTENDED",
                    source: "PORTAL",
                    requestId,
                    correlationId: requestId,
                    idempotencyKey: `offer_${newOffer.id}`,
                    metadata: { 
                        offerId: newOffer.id, 
                        decisionMakerId: auth.user.id,
                        decisionAt: new Date().toISOString(),
                        ...((application.status === "INTERVIEW_BOOKED" || application.status === "INTERVIEW_ATTENDED") ? { interviewOutcome: "successful" } : {})
                    },
                });
            }

            return newOffer;
        });

        // Send Email with Magic Link
        const { token } = createOfferToken(offer.id);
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3010";
        const offerLink = `${baseUrl}/candidate/offer/${encodeURIComponent(token)}`;
        
        await sendJobOfferEmail({
            applicantName: application.firstName,
            applicantEmail: application.email,
            role,
            offerLink,
        });

        return NextResponse.json(offer, { status: 201 });
    } catch (error) {
        console.error("Failed to create offer:", error);
        return NextResponse.json({ error: "Failed to create offer" }, { status: 500 });
    }
}
