import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeCoverImagePath } from "@/lib/blog-image";
import { BLOG_ROLES, requirePortal } from "@/lib/security";

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const post = await prisma.blogPost.findUnique({
            where: { id },
        });

        if (!post) {
            return NextResponse.json(
                { error: "Post not found." },
                { status: 404 }
            );
        }
        if (!post.published) {
            const auth = await requirePortal(req, BLOG_ROLES);
            if (auth.response) return auth.response;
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
    { params }: { params: Promise<{ id: string }> }
) {
    const auth = await requirePortal(req, BLOG_ROLES, true);
    if (auth.response) return auth.response;
    try {
        const { id } = await params;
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
            where: { id },
            data: {
                ...(title !== undefined && { title }),
                ...(slug !== undefined && { slug }),
                ...(excerpt !== undefined && { excerpt }),
                ...(content !== undefined && { content }),
                ...(coverImage !== undefined && { coverImage: normalizeCoverImagePath(coverImage) }),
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

        const user = auth.user;
        {
            const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
            await prisma.auditLog.create({
                data: {
                    userId: user.id,
                    userName: user.name,
                    userRole: user.role,
                    action: "blog.update",
                    entityType: "BlogPost",
                    entityId: post.id,
                    ipAddress: ip,
                }
            });
        }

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
    _context: { params: Promise<{ id: string }> }
) {
    return NextResponse.json({ error: "Blog post deletion is disabled. Unpublish the post instead." }, { status: 405, headers: { Allow: "GET, PATCH" } });
}
