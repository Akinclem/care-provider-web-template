import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyOfferToken } from "@/lib/offers";
import { SITE } from "@/lib/constants";
import OfferClient from "./OfferClient";

export const metadata = {
    title: `Job Offer | ${SITE.name}`,
    description: "Review your job offer details securely.",
};

export default async function CandidateOfferPage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = await params;
    
    // 1. Verify token
    const offerId = verifyOfferToken(token);
    if (!offerId) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 text-center">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-red-100">
                    <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Link Expired or Invalid</h1>
                    <p className="text-gray-500 mb-6">
                        This offer link is no longer valid or has expired. Please contact our recruitment team if you believe this is a mistake.
                    </p>
                </div>
            </div>
        );
    }

    // 2. Fetch Offer
    const offer = await prisma.offer.findUnique({
        where: { id: offerId },
        include: { application: true }
    });

    if (!offer) {
        notFound();
    }

    // Parse termsSnapshot
    let terms: any = {};
    if (typeof offer.termsSnapshot === "string") {
        try { terms = JSON.parse(offer.termsSnapshot); } catch {}
    } else if (offer.termsSnapshot) {
        terms = offer.termsSnapshot;
    }

    return (
        <OfferClient 
            offer={{
                id: offer.id,
                status: offer.status,
                terms,
                issuedAt: offer.issuedAt ? offer.issuedAt.toISOString() : offer.createdAt.toISOString(),
                candidateName: `${offer.application.firstName} ${offer.application.lastName}`,
            }}
            token={token}
        />
    );
}
