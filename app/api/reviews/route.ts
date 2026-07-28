import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkFormRateLimit } from "@/lib/rate-limit";
import { hasStrictSameOrigin } from "@/lib/csrf";
import { getCurrentUser } from "@/lib/auth";

export async function GET(_req: NextRequest) {
    try {
        const user = await getCurrentUser();
        const approvedOnly = !user;

        const reviews = await prisma.review.findMany({
            where: approvedOnly ? { approved: true } : undefined,
            orderBy: { createdAt: "desc" },
        });
        return NextResponse.json(reviews);
    } catch (error) {
        console.error("[reviews] GET failed:", error);
        return NextResponse.json([], { status: 200 });
    }
}

export async function POST(req: NextRequest) {
    if (!hasStrictSameOrigin(req)) {
        return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-nf-client-connection-ip") || "unknown";
    const limit = await checkFormRateLimit(ip);
    if (!limit.allowed) {
        return NextResponse.json(
            { error: "Too many submissions. Please try again later." },
            { status: 429, headers: { "Retry-After": String(Math.ceil((limit.resetAt - Date.now()) / 1000)) } }
        );
    }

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
