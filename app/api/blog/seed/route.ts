import { NextResponse } from "next/server";
import { seedBlogPosts } from "@/lib/blog-seed";

export async function GET() {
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
