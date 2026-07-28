import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkFormRateLimit } from "@/lib/rate-limit";
import { parseReferenceSubmission, referenceTokenDigest, verifyReferenceToken } from "@/lib/references";
import { hasStrictSameOrigin } from "@/lib/csrf";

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

        const tokenDigest = referenceTokenDigest(token);
        let refReq = await prisma.referenceRequest.findUnique({
            where: { tokenDigest },
        });
        if (!refReq) {
            refReq = await prisma.referenceRequest.findUnique({
                where: { id: requestId },
            });
        }
        if (!refReq) {
            return NextResponse.json({ error: "Reference request not found." }, { status: 404 });
        }
        if (requestId !== refReq.id || refReq.tokenRevokedAt || refReq.tokenConsumedAt) {
            return NextResponse.json({ error: "Invalid or expired token." }, { status: 403 });
        }

        // Mark as opened if still pending/sent
        if (refReq.status === "SENT" || refReq.status === "PENDING") {
            await prisma.referenceRequest.updateMany({
                where: { id: refReq.id, status: { in: ["SENT", "PENDING"] } },
                data: { status: "OPENED", openedAt: new Date() },
            });
        }

        // Return limited data (only what the referee form needs)
        return NextResponse.json({
            id: refReq.id,
            applicantName: refReq.applicantName,
            applicantRole: refReq.applicantRole,
            refereeName: refReq.refereeName,
            refereeOrg: refReq.refereeOrg,
            status: refReq.status === "COMPLETED" ? "completed" : "open",
            expiresAt: refReq.expiresAt.toISOString(),
        }, { headers: { "Cache-Control": "no-store" } });
    } catch {
        return NextResponse.json({ error: "Failed to load reference." }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const length = Number(req.headers.get("content-length") || "0");
        if (!hasStrictSameOrigin(req) || !req.headers.get("content-type")?.toLowerCase().startsWith("application/json") || length > 64 * 1024) {
            return NextResponse.json({ error: "Invalid submission request." }, { status: 403 });
        }

        const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-nf-client-connection-ip") || "unknown";
        const limit = await checkFormRateLimit(ip);
        if (!limit.allowed) {
            return NextResponse.json(
                { error: "Too many submissions. Please try again later." },
                { status: 429, headers: { "Retry-After": String(Math.ceil((limit.resetAt - Date.now()) / 1000)) } }
            );
        }

        const parsed = parseReferenceSubmission(await req.json());
        if (!parsed) return NextResponse.json({ error: "Invalid reference response." }, { status: 400 });
        const { token, responses } = parsed;

        // Verify token
        const requestId = verifyReferenceToken(token);
        if (!requestId) {
            return NextResponse.json(
                { error: "Invalid or expired token. Please contact Care Business Group for a new link." },
                { status: 403 }
            );
        }

        // Find the reference request by token or id
        const tokenDigest = referenceTokenDigest(token);
        let refReq = await prisma.referenceRequest.findUnique({
            where: { tokenDigest },
        });
        if (!refReq) {
            refReq = await prisma.referenceRequest.findUnique({
                where: { id: requestId },
            });
        }
        if (!refReq) {
            return NextResponse.json({ error: "Reference request not found." }, { status: 404 });
        }
        if (requestId !== refReq.id || refReq.tokenRevokedAt || refReq.tokenConsumedAt) {
            return NextResponse.json({ error: "Invalid or expired token." }, { status: 403 });
        }

        if (refReq.status === "COMPLETED") {
            return NextResponse.json({ error: "This reference has already been submitted." }, { status: 400 });
        }

        if (refReq.status === "EXPIRED" || refReq.status === "REVOKED") {
            return NextResponse.json({ error: "This reference request has expired." }, { status: 403 });
        }

        const result = await prisma.referenceRequest.updateMany({
            where: { id: refReq.id, tokenConsumedAt: null, tokenRevokedAt: null, status: { in: ["PENDING", "SENT", "OPENED"] }, expiresAt: { gt: new Date() } },
            data: {
                status: "COMPLETED",
                completedAt: new Date(),
                tokenConsumedAt: new Date(),
                refereeConfirmDate: new Date().toISOString().split("T")[0],
                ...responses,
            },
        });
        if (result.count !== 1) return NextResponse.json({ error: "This reference can no longer be submitted." }, { status: 409 });

        return NextResponse.json({ success: true, id: refReq.id }, { headers: { "Cache-Control": "no-store" } });
    } catch {
        return NextResponse.json({ error: "Failed to submit reference." }, { status: 500 });
    }
}
