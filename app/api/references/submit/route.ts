import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyReferenceToken } from "@/lib/references";

/**
 * GET /api/references/submit?token=xxx — Public endpoint for referees to load their reference form data.
 * POST /api/references/submit — Public endpoint for referees to submit their reference.
 */

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const token = searchParams.get("token");

        if (!token) {
            return NextResponse.json({ error: "Token is required." }, { status: 400 });
        }

        const requestId = verifyReferenceToken(token);
        if (!requestId) {
            return NextResponse.json(
                { error: "Invalid or expired token." },
                { status: 403 }
            );
        }

        const refReq = await prisma.referenceRequest.findUnique({
            where: { token },
        });
        if (!refReq) {
            return NextResponse.json({ error: "Reference request not found." }, { status: 404 });
        }

        // Mark as opened if still pending/sent
        if (refReq.status === "sent" || refReq.status === "pending") {
            await prisma.referenceRequest.update({
                where: { token },
                data: { status: "opened", openedAt: new Date() },
            });
        }

        // Return limited data (only what the referee form needs)
        return NextResponse.json({
            id: refReq.id,
            applicantName: refReq.applicantName,
            applicantRole: refReq.applicantRole,
            refereeName: refReq.refereeName,
            refereeOrg: refReq.refereeOrg,
            status: refReq.status === "completed" ? "completed" : "open",
            expiresAt: refReq.expiresAt.toISOString(),
        });
    } catch {
        return NextResponse.json({ error: "Failed to load reference." }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { token, ...responses } = body as {
            token: string;
            jobTitle?: string;
            employmentStartDate?: string;
            employmentEndDate?: string;
            reasonForLeaving?: string;
            dutiesDescription?: string;
            attendanceRating?: string;
            punctualityRating?: string;
            competenceRating?: string;
            conductRating?: string;
            teamworkRating?: string;
            reliabilityRating?: string;
            wouldReemploy?: string;
            safeguardingConcerns?: boolean;
            safeguardingDetails?: string;
            disciplinaryActions?: boolean;
            disciplinaryDetails?: string;
            suitableForVulnerableAdults?: string;
            overallRecommendation?: string;
            additionalComments?: string;
            refereeSignature?: string;
        };

        if (!token) {
            return NextResponse.json({ error: "Token is required." }, { status: 400 });
        }

        // Verify token
        const requestId = verifyReferenceToken(token);
        if (!requestId) {
            return NextResponse.json(
                { error: "Invalid or expired token. Please contact Zenith Assure Care Group for a new link." },
                { status: 403 }
            );
        }

        // Find the reference request by token
        const refReq = await prisma.referenceRequest.findUnique({
            where: { token },
        });
        if (!refReq) {
            return NextResponse.json({ error: "Reference request not found." }, { status: 404 });
        }

        if (refReq.status === "completed") {
            return NextResponse.json({ error: "This reference has already been submitted." }, { status: 400 });
        }

        if (refReq.status === "expired") {
            return NextResponse.json({ error: "This reference request has expired." }, { status: 403 });
        }

        // Validate required fields
        if (!responses.refereeSignature) {
            return NextResponse.json({ error: "Signature is required." }, { status: 400 });
        }

        // Save responses
        const updated = await prisma.referenceRequest.update({
            where: { token },
            data: {
                status: "completed",
                completedAt: new Date(),
                refereeConfirmDate: new Date().toISOString().split("T")[0],
                ...responses,
            },
        });

        return NextResponse.json({ success: true, id: updated.id });
    } catch {
        return NextResponse.json({ error: "Failed to submit reference." }, { status: 500 });
    }
}
