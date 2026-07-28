import { NextRequest, NextResponse } from "next/server";
import { seedBlogPosts } from "@/lib/blog-seed";
import { requirePortal } from "@/lib/security";

export async function POST(req: NextRequest) {
    const auth = await requirePortal(req, ["SUPER_ADMIN"], true);
    if (auth.response) return auth.response;
    try {
        const result = await seedBlogPosts();
        return NextResponse.json(result);
    } catch (error) {
        console.error("Blog seed error:", error);
        return NextResponse.json(
            { error: "Failed to seed blog posts." },
            { status: 500 }
        );
    }
}
