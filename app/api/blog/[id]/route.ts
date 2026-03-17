import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
    _req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const post = await prisma.blogPost.findUnique({
            where: { id: params.id },
        });

        if (!post) {
            return NextResponse.json(
                { error: "Post not found." },
                { status: 404 }
            );
        }

        return NextResponse.json(post);
    } catch {
        return NextResponse.json(
            { error: "Failed to fetch post." },
            { status: 500 }
        );
    }
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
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

        const post = await prisma.blogPost.update({
            where: { id: params.id },
            data: {
                ...(title !== undefined && { title }),
                ...(slug !== undefined && { slug }),
                ...(excerpt !== undefined && { excerpt }),
                ...(content !== undefined && { content }),
                ...(coverImage !== undefined && { coverImage }),
                ...(author !== undefined && { author }),
                ...(category !== undefined && { category }),
                ...(tags !== undefined && { tags }),
                ...(published !== undefined && { published }),
                ...(featured !== undefined && { featured }),
                ...(seoTitle !== undefined && { seoTitle }),
                ...(seoDescription !== undefined && { seoDescription }),
                ...(readingTime !== undefined && { readingTime }),
            },
        });

        return NextResponse.json(post);
    } catch {
        return NextResponse.json(
            { error: "Failed to update post." },
            { status: 500 }
        );
    }
}

export async function DELETE(
    _req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        await prisma.blogPost.delete({
            where: { id: params.id },
        });
        return NextResponse.json({ success: true });
    } catch {
        return NextResponse.json(
            { error: "Failed to delete post." },
            { status: 500 }
        );
    }
}
