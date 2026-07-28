import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { RECRUITMENT_ROLES, requirePortal } from "@/lib/security";

const EMPTY_STATS = {
    applications: { total: 0, new: 0, shortlisted: 0, interviewBooked: 0 },
    reviews: { total: 0, approved: 0, approvalRate: 0, averageRating: 0, ratingDistribution: [1,2,3,4,5].map(r => ({ rating: r, count: 0 })) },
    messages: { total: 0, new: 0 },
};

export async function GET(req: NextRequest) {
    const auth = await requirePortal(req, RECRUITMENT_ROLES);
    if (auth.response) return auth.response;
    try {
        const [
            totalApplications,
            newApplications,
            shortlistedApplications,
            interviewBookedApplications,
            totalReviews,
            approvedReviews,
            averageRating,
            ratingDistribution,
            totalMessages,
            newMessages,
        ] = await Promise.all([
            prisma.jobApplication.count(),
            prisma.jobApplication.count({ where: { status: "SUBMITTED" } }),
            prisma.jobApplication.count({ where: { status: "SHORTLISTED" } }),
            prisma.jobApplication.count({ where: { status: { in: ["INTERVIEW_BOOKED", "INTERVIEW_ATTENDED"] } } }),
            prisma.review.count(),
            prisma.review.count({ where: { approved: true } }),
            prisma.review.aggregate({ _avg: { rating: true } }),
            Promise.all(
                [1, 2, 3, 4, 5].map(async (rating) => ({
                    rating,
                    count: await prisma.review.count({ where: { rating } }),
                }))
            ),
            prisma.contactEnquiry.count(),
            prisma.contactEnquiry.count({ where: { status: "new" } }),
        ]);

        const approvalRate =
            totalReviews > 0 ? Math.round((approvedReviews / totalReviews) * 100) : 0;

        return NextResponse.json({
            applications: {
                total: totalApplications,
                new: newApplications,
                shortlisted: shortlistedApplications,
                interviewBooked: interviewBookedApplications,
            },
            reviews: {
                total: totalReviews,
                approved: approvedReviews,
                approvalRate,
                averageRating: averageRating._avg.rating
                    ? Math.round(averageRating._avg.rating * 10) / 10
                    : 0,
                ratingDistribution,
            },
            messages: {
                total: totalMessages,
                new: newMessages,
            },
        });
    } catch (error) {
        console.error("[admin/stats] DB query failed:", error);
        // Return zeroed stats so the dashboard still renders
        return NextResponse.json(EMPTY_STATS, { status: 200 });
    }
}

