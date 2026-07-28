import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyOfferToken } from "@/lib/offers";
import { hasStrictSameOrigin } from "@/lib/csrf";

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ token: string }> }
) {
    if (!hasStrictSameOrigin(req)) return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
    try {
        const { token } = await params;
        const offerId = verifyOfferToken(token);
        if (!offerId) {
            return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 });
        }

        const body = await req.json();
        const { action, candidateNotes, signatureName } = body; // "accept" or "decline"

        if (action !== "accept" && action !== "decline") {
            return NextResponse.json({ error: "Invalid action" }, { status: 400 });
        }

        if (action === "accept" && (!signatureName || !signatureName.trim())) {
            return NextResponse.json({ error: "Digital signature is required to accept offer" }, { status: 400 });
        }

        const offer = await prisma.offer.findUnique({
            where: { id: offerId },
            include: { application: true }
        });

        if (!offer) {
            return NextResponse.json({ error: "Offer not found" }, { status: 404 });
        }

        if (offer.status !== "ISSUED") {
            return NextResponse.json({ error: `Offer has already been ${offer.status.toLowerCase()}` }, { status: 400 });
        }

        const nextStatus = action === "accept" ? "ACCEPTED" : "DECLINED";
        const ipAddress = req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "Unknown";

        let parsedTerms: any = {};
        if (typeof offer.termsSnapshot === "string") {
            try { parsedTerms = JSON.parse(offer.termsSnapshot); } catch {}
        } else if (offer.termsSnapshot) {
            parsedTerms = offer.termsSnapshot;
        }

        // Merge signature metadata into offer terms JSON
        const updatedTerms = {
            ...parsedTerms,
            signatureName: signatureName || null,
            signatureIp: ipAddress,
            signedAt: new Date().toISOString(),
            candidateNotes: candidateNotes || null
        };

        const updatedOffer = await prisma.offer.update({
            where: { id: offer.id },
            data: {
                status: nextStatus,
                termsSnapshot: JSON.stringify(updatedTerms),
                respondedAt: new Date()
            }
        });

        // Ensure JobApplication status remains valid enum value (OFFERED)
        if (action === "accept") {
            await prisma.jobApplication.update({
                where: { id: offer.applicationId },
                data: { status: "OFFERED" }
            });
        }

        return NextResponse.json(updatedOffer, { status: 200 });

    } catch (error: any) {
        console.error("Offer update failed:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
