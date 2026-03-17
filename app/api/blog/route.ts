import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const featured = searchParams.get("featured");
    const slug = searchParams.get("slug");
    const all = searchParams.get("all");

    const where: Record<string, unknown> = {};

    // By default only return published posts, unless ?all=true
    if (all !== "true") {
        where.published = true;
    }

    if (category && category !== "All") {
        where.category = category;
    }
    if (featured === "true") {
        where.featured = true;
    }
    if (slug) {
        where.slug = slug;
    }

    const posts = await prisma.blogPost.findMany({
        where,
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(posts);
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const {
            title,
            slug,
            excerpt,
            content,
            coverImage,
            author,
            category,
            tags,
            published,
            featured,
            seoTitle,
            seoDescription,
            readingTime,
        } = body;

        if (!title || !slug || !excerpt || !content) {
            return NextResponse.json(
                { error: "Title, slug, excerpt, and content are required." },
                { status: 400 }
            );
        }

        const post = await prisma.blogPost.create({
            data: {
                title,
                slug,
                excerpt,
                content,
                coverImage: coverImage || null,
                author: author || "Zenith Assure Care Group",
                category: category || "Care Advice",
                tags: tags || null,
                published: published ?? false,
                featured: featured ?? false,
                seoTitle: seoTitle || null,
                seoDescription: seoDescription || null,
                readingTime: readingTime ?? 5,
            },
        });

        return NextResponse.json(post, { status: 201 });
    } catch (error) {
        console.error("Blog post creation error:", error);
        return NextResponse.json(
            { error: "Failed to create blog post." },
            { status: 500 }
        );
    }
}
