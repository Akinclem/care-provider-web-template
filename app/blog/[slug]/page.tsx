import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { JsonLd } from "@/components/seo/JsonLd";
import BlogPostClient from "./BlogPostClient";
import { toAbsoluteImageUrl } from "@/lib/blog-image";

const BASE_URL = "https://www.carebusiness.com";

interface Props {
    params: Promise<{ slug: string }>;
}

// Render at request time — blog post content is dynamic
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const resolvedParams = await params;

    try {
        const post = await prisma.blogPost.findFirst({
            where: { slug: resolvedParams.slug, published: true },
            select: { title: true, excerpt: true, seoTitle: true, seoDescription: true, coverImage: true },
        });

        if (!post) return { title: "Post Not Found" };

        const title = post.seoTitle || post.title;
        const description = post.seoDescription || post.excerpt;

        return {
            title,
            description,
            alternates: {
                canonical: `/blog/${resolvedParams.slug}`,
            },
            openGraph: {
                title: `${title} | Care Business Group`,
                description: description ?? undefined,
                type: "article",
                images: [{ url: toAbsoluteImageUrl(post.coverImage, BASE_URL) }],
            },
            twitter: {
                card: "summary_large_image",
                title,
                description: description ?? undefined,
            },
        };
    } catch {
        return { title: "Blog" };
    }
}

export default async function BlogPostPage({ params }: Props) {
    const resolvedParams = await params;

    let post: {
        title: string;
        excerpt: string | null;
        coverImage: string | null;
        createdAt: Date;
        updatedAt: Date;
        author: string | null;
    } | null = null;

    try {
        post = await prisma.blogPost.findFirst({
            where: { slug: resolvedParams.slug, published: true },
            select: {
                title: true,
                excerpt: true,
                coverImage: true,
                createdAt: true,
                updatedAt: true,
                author: true,
            },
        });
    } catch {
        // DB unavailable — render page without structured data
    }

    const articleSchema = post
        ? {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.excerpt,
            image: toAbsoluteImageUrl(post.coverImage, BASE_URL),
            datePublished: post.createdAt?.toISOString(),
            dateModified: post.updatedAt?.toISOString(),
            author: {
                "@type": "Person",
                name: post.author || "Care Business Group",
            },
            publisher: {
                "@type": "Organization",
                name: "Care Business Group",
                logo: {
                    "@type": "ImageObject",
                    url: `${BASE_URL}/care_logo.png`,
                },
            },
            mainEntityOfPage: {
                "@type": "WebPage",
                "@id": `${BASE_URL}/blog/${resolvedParams.slug}`,
            },
        }
        : null;

    return (
        <>
            {articleSchema && <JsonLd data={articleSchema} />}
            <BlogPostClient />
        </>
    );
}
