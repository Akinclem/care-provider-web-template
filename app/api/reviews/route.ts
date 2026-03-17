import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const approvedOnly = searchParams.get("approved") === "true";

    const reviews = await prisma.review.findMany({
        where: approvedOnly ? { approved: true } : undefined,
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(reviews);
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { reviewerName, relationship, rating, title, content, website } = body;

        // Honeypot spam check
        if (website) {
            return NextResponse.json({ success: true }, { status: 201 });
        }

        if (!reviewerName || !relationship || !rating || !content) {
            return NextResponse.json(
                { error: "Name, relationship, rating, and review content are required." },
                { status: 400 }
            );
        }

        if (rating < 1 || rating > 5) {
            return NextResponse.json(
                { error: "Rating must be between 1 and 5." },
                { status: 400 }
            );
        }

        const review = await prisma.review.create({
            data: {
                reviewerName,
                relationship,
                rating: Number(rating),
                title: title || null,
                content,
            },
        });

        return NextResponse.json(review, { status: 201 });
    } catch (error) {
        console.error("Review submission error:", error);
        return NextResponse.json(
            { error: "Failed to submit review. Please try again." },
            { status: 500 }
        );
    }
}
