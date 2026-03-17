import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
    const [
        totalApplications,
        newApplications,
        shortlistedApplications,
        interviewBookedApplications,
        totalReviews,
        approvedReviews,
        averageRating,
        ratingDistribution,
    ] = await Promise.all([
        prisma.jobApplication.count(),
        prisma.jobApplication.count({ where: { status: "new" } }),
        prisma.jobApplication.count({ where: { status: "shortlisted" } }),
        prisma.jobApplication.count({ where: { status: "interview_booked" } }),
        prisma.review.count(),
        prisma.review.count({ where: { approved: true } }),
        prisma.review.aggregate({ _avg: { rating: true } }),
        Promise.all(
            [1, 2, 3, 4, 5].map(async (rating) => ({
                rating,
                count: await prisma.review.count({ where: { rating } }),
            }))
        ),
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
    });
}
