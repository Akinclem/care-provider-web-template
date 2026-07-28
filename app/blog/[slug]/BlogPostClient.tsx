"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { BlogImage } from "@/components/blog/BlogImage";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { marked } from "marked";
import { SITE } from "@/lib/constants";
import {
    ArrowLeft,
    BookOpen,
    Calendar,
    Clock,
    Tag,
    User,
    Loader2,
    Link2,
    Facebook,
    Linkedin,
    Twitter,
    CheckCircle,
    ArrowRight,
    Phone,
    Mail,
    Shield,
    Award,
    Sparkles,
} from "lucide-react";

interface BlogPost {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    coverImage: string | null;
    author: string;
    category: string;
    tags: string | null;
    featured: boolean;
    seoTitle: string | null;
    seoDescription: string | null;
    readingTime: number;
    createdAt: string;
}

export default function BlogPostClient() {
    const params = useParams();
    const slug = params.slug as string;

    const [post, setPost] = useState<BlogPost | null>(null);
    const [relatedPosts, setRelatedPosts] = useState<BlogPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        async function fetchPost() {
            try {
                const res = await fetch(`/api/blog?slug=${slug}`);
                const data = await res.json();
                if (data.length > 0) {
                    setPost(data[0]);
                    // Fetch related posts from same category
                    const relRes = await fetch(
                        `/api/blog?category=${encodeURIComponent(data[0].category)}`
                    );
                    const relData = await relRes.json();
                    setRelatedPosts(
                        relData
                            .filter((p: BlogPost) => p.id !== data[0].id)
                            .slice(0, 3)
                    );
                }
            } catch {
                /* ignore */
            } finally {
                setLoading(false);
            }
        }
        fetchPost();
    }, [slug]);

    // Update page title
    useEffect(() => {
        if (post) {
            document.title = post.seoTitle || `${post.title} | Care Business Group`;
            const metaDesc = document.querySelector('meta[name="description"]');
            if (metaDesc && post.seoDescription) {
                metaDesc.setAttribute("content", post.seoDescription);
            }
        }
    }, [post]);

    function copyLink() {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    function shareUrl(platform: string) {
        const url = encodeURIComponent(window.location.href);
        const title = encodeURIComponent(post?.title || "");
        const urls: Record<string, string> = {
            facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
            linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
            twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`,
        };
        window.open(urls[platform], "_blank", "width=600,height=400");
    }

    if (loading) {
        return (
            <>
                <section className="page-header">
                    <div className="relative mx-auto max-w-site px-4 sm:px-6 lg:px-8 text-center">
                        <Loader2 className="h-8 w-8 animate-spin text-CareBusiness-300 mx-auto" />
                    </div>
                </section>
                <section className="bg-white py-20">
                    <div className="flex justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-CareBusiness-500" />
                    </div>
                </section>
            </>
        );
    }

    if (!post) {
        return (
            <>
                <section className="page-header">
                    <div className="relative mx-auto max-w-site px-4 sm:px-6 lg:px-8 text-center">
                        <h1 className="font-display text-4xl font-bold">Post Not Found</h1>
                        <p className="mt-4 text-navy-200">
                            This article may have been removed or the link is incorrect.
                        </p>
                    </div>
                </section>
                <section className="bg-white py-20">
                    <div className="text-center">
                        <Link
                            href="/blog"
                            className="inline-flex items-center gap-2 text-CareBusiness-600 font-semibold hover:text-CareBusiness-700 transition-colors"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back to Blog
                        </Link>
                    </div>
                </section>
            </>
        );
    }

    const parsedTags: string[] = post.tags ? JSON.parse(post.tags) : [];

    return (
        <>
            {/* Hero Header */}
            <section className="page-header">
                <div className="relative mx-auto max-w-site px-4 sm:px-6 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                    >
                        <Link
                            href="/blog"
                            className="inline-flex items-center gap-1.5 text-sm text-CareBusiness-300 hover:text-white mb-6 transition-colors"
                        >
                            <ArrowLeft className="h-4 w-4" /> Back to Blog
                        </Link>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="max-w-4xl"
                    >
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold rounded-full bg-white/10 border border-white/20 px-3 py-1 text-CareBusiness-300 backdrop-blur-sm mb-4">
                            <Tag className="h-3 w-3" />
                            {post.category}
                        </span>
                        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
                            {post.title}
                        </h1>
                        <div className="flex flex-wrap items-center gap-4 mt-6 text-sm text-navy-200">
                            <span className="flex items-center gap-1.5">
                                <User className="h-4 w-4" />
                                {post.author}
                            </span>
                            <span className="flex items-center gap-1.5">
                                <Calendar className="h-4 w-4" />
                                {new Date(post.createdAt).toLocaleDateString("en-GB", {
                                    day: "numeric",
                                    month: "long",
                                    year: "numeric",
                                })}
                            </span>
                            <span className="flex items-center gap-1.5">
                                <Clock className="h-4 w-4" />
                                {post.readingTime} min read
                            </span>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Cover Image */}
            {post.coverImage && (
                <section className="bg-white">
                    <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8 -mt-8">
                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="relative aspect-[16/8] rounded-2xl overflow-hidden shadow-xl border border-CareBusiness-100"
                        >
                            <BlogImage
                                src={post.coverImage}
                                alt={post.title}
                            />
                        </motion.div>
                    </div>
                </section>
            )}

            {/* Article Content */}
            <section className="bg-white py-12 sm:py-16">
                <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                        {/* Main Content Column */}
                        <div className="lg:col-span-8">
                            <motion.article
                                initial={{ opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.3 }}
                                className="prose prose-lg max-w-none text-justify prose-headings:text-left prose-headings:font-display prose-headings:text-navy-900 prose-p:text-navy-700 prose-p:leading-relaxed prose-a:text-CareBusiness-600 prose-a:no-underline hover:prose-a:underline prose-li:text-navy-700 prose-strong:text-navy-900 prose-ul:space-y-1"
                                dangerouslySetInnerHTML={{ 
                                    __html: marked.parse(
                                        post.content
                                            .replace(/020\s*7123\s*4567/g, SITE.phoneDisplay)
                                            .replace(/carebusinessgroup\.com/gi, "carebusiness.com")
                                            .replace(/info@carebusiness\.co\.uk/g, SITE.email), 
                                        { breaks: true }
                                    ) as string 
                                }}
                            />

                            {/* Tags */}
                            {parsedTags.length > 0 && (
                                <div className="mt-10 pt-8 border-t border-CareBusiness-100">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Tag className="h-4 w-4 text-navy-400" />
                                        {parsedTags.map((tag) => (
                                            <span
                                                key={tag}
                                                className="text-xs font-semibold bg-CareBusiness-50 text-CareBusiness-700 rounded-full px-3 py-1"
                                            >
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Sidebar Column */}
                        <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
                            {/* Book Care CTA Card */}
                            <div className="bg-gradient-to-br from-navy-950 via-navy-900 to-CareBusiness-900 text-white rounded-2xl p-6 shadow-xl border border-white/10 relative overflow-hidden group">
                                <div className="absolute inset-0 opacity-[0.03] dot-grid" aria-hidden="true" />
                                <div className="relative">
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-400/20 border border-gold-400/30 px-3 py-1 text-xs font-semibold text-gold-300 mb-4">
                                        <Sparkles className="h-3 w-3" /> Free Assessment
                                    </span>
                                    <h3 className="font-display text-xl font-bold mb-2">Need Personalised Home Care?</h3>
                                    <p className="text-sm text-navy-200 leading-relaxed mb-6">
                                        Speak with our Glasgow-based care specialists for a free, no-obligation assessment shaped around your family&apos;s needs.
                                    </p>
                                    <Link
                                        href="/free-assessment"
                                        className="btn-shimmer pressable-lift w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 py-3.5 font-semibold text-white hover:from-CareBusiness-400 hover:to-CareBusiness-500 shadow-md"
                                    >
                                        Book Care Assessment
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                </div>
                            </div>

                            {/* CareBusiness Info Board */}
                            <div className="bg-navy-50/50 border border-navy-100 rounded-2xl p-6 space-y-5 shadow-sm">
                                <h3 className="font-display text-base font-bold text-navy-900">About {SITE.shortName}</h3>
                                <ul className="space-y-3.5">
                                    <li className="flex gap-3 text-sm text-navy-600">
                                        <Shield className="h-5 w-5 text-CareBusiness-500 shrink-0 mt-0.5" />
                                        <span>Care Inspectorate Registered (Glasgow, Scotland)</span>
                                    </li>
                                    <li className="flex gap-3 text-sm text-navy-600">
                                        <Award className="h-5 w-5 text-care-500 shrink-0 mt-0.5" />
                                        <span>SSSC Regulated Care Staff</span>
                                    </li>
                                    <li className="flex gap-3 text-sm text-navy-600">
                                        <Phone className="h-5 w-5 text-CareBusiness-500 shrink-0 mt-0.5" />
                                        <a href={`tel:${SITE.phone}`} className="hover:text-CareBusiness-600 font-medium">{SITE.phoneDisplay}</a>
                                    </li>
                                    <li className="flex gap-3 text-sm text-navy-600">
                                        <Mail className="h-5 w-5 text-CareBusiness-500 shrink-0 mt-0.5" />
                                        <a href={`mailto:${SITE.email}`} className="hover:text-CareBusiness-600 font-medium">{SITE.email}</a>
                                    </li>
                                </ul>
                            </div>

                            {/* Share Widget */}
                            <div className="bg-white border border-CareBusiness-100 rounded-2xl p-6 shadow-sm">
                                <h3 className="font-display text-sm font-bold text-navy-900 mb-3">Share This Article</h3>
                                <div className="flex flex-col gap-2">
                                    <button
                                        onClick={copyLink}
                                        className="w-full inline-flex items-center justify-between gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl bg-CareBusiness-50 text-CareBusiness-700 hover:bg-CareBusiness-100 transition-colors"
                                    >
                                        <span className="flex items-center gap-1.5">
                                            <Link2 className="h-3.5 w-3.5" /> {copied ? "Link Copied!" : "Copy Link"}
                                        </span>
                                        {copied && <CheckCircle className="h-3.5 w-3.5 text-care-500" />}
                                    </button>
                                    <button
                                        onClick={() => shareUrl("facebook")}
                                        className="w-full inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl bg-[#1877F2]/10 text-[#1877F2] hover:bg-[#1877F2]/20 transition-colors"
                                    >
                                        <Facebook className="h-3.5 w-3.5" /> Share on Facebook
                                    </button>
                                    <button
                                        onClick={() => shareUrl("linkedin")}
                                        className="w-full inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl bg-[#0A66C2]/10 text-[#0A66C2] hover:bg-[#0A66C2]/20 transition-colors"
                                    >
                                        <Linkedin className="h-3.5 w-3.5" /> Share on LinkedIn
                                    </button>
                                    <button
                                        onClick={() => shareUrl("twitter")}
                                        className="w-full inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl bg-navy-100 text-navy-700 hover:bg-navy-200 transition-colors"
                                    >
                                        <Twitter className="h-3.5 w-3.5" /> Share on Twitter
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Related Posts */}
            {relatedPosts.length > 0 && (
                <section className="bg-gradient-to-b from-CareBusiness-50/50 to-white py-16 sm:py-20 border-t border-CareBusiness-100">
                    <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
                        <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900 mb-8">
                            Related{" "}
                            <span className="bg-gradient-to-r from-CareBusiness-600 to-care-500 bg-clip-text text-transparent">
                                Articles
                            </span>
                        </h2>
                        <div className="grid md:grid-cols-3 gap-6">
                            {relatedPosts.map((rel, idx) => (
                                <motion.div
                                    key={rel.id}
                                    initial={{ opacity: 0, y: 24 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: 0.5,
                                        delay: idx * 0.1,
                                    }}
                                >
                                    <Link href={`/blog/${rel.slug}`}>
                                        <div className="group rounded-2xl border border-CareBusiness-100 bg-white overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full flex flex-col">
                                            <div className="relative aspect-[16/10] bg-gradient-to-br from-CareBusiness-100 to-care-50">
                                                <BlogImage
                                                    src={rel.coverImage}
                                                    alt={rel.title}
                                                />
                                            </div>
                                            <div className="p-5 flex flex-col flex-1">
                                                <h3 className="font-display text-base font-bold text-navy-900 group-hover:text-CareBusiness-600 transition-colors mb-2 line-clamp-2">
                                                    {rel.title}
                                                </h3>
                                                <p className="text-navy-500 text-sm line-clamp-2 flex-1">
                                                    {rel.excerpt}
                                                </p>
                                                <span className="inline-flex items-center gap-1 text-sm font-semibold text-CareBusiness-600 mt-3 group-hover:gap-2 transition-all">
                                                    Read More
                                                    <ArrowRight className="h-3.5 w-3.5" />
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </>
    );
}
