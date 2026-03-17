"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
    BookOpen,
    Calendar,
    Clock,
    Tag,
    Loader2,
    ArrowRight,
    Sparkles,
} from "lucide-react";

interface BlogPost {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    coverImage: string | null;
    author: string;
    category: string;
    tags: string | null;
    featured: boolean;
    readingTime: number;
    createdAt: string;
}

const CATEGORIES = [
    "All",
    "Care Advice",
    "Family Support",
    "Industry News",
    "Company Updates",
];

export default function BlogPage() {
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState("All");

    useEffect(() => {
        fetchPosts();
    }, [activeCategory]);

    async function fetchPosts() {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (activeCategory !== "All") {
                params.set("category", activeCategory);
            }
            const res = await fetch(`/api/blog?${params.toString()}`);
            const data = await res.json();
            setPosts(data);
        } catch {
            /* ignore */
        } finally {
            setLoading(false);
        }
    }

    const featuredPosts = posts.filter((p) => p.featured);
    const regularPosts = posts.filter((p) => !p.featured);

    return (
        <>
            {/* Hero */}
            <section className="page-header">
                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                        className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-sm text-zenith-300 mb-6 backdrop-blur-sm"
                    >
                        <BookOpen className="h-4 w-4" />
                        Insights &amp; Advice
                    </motion.div>
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="font-display text-4xl sm:text-5xl font-bold"
                    >
                        Our{" "}
                        <span className="bg-gradient-to-r from-zenith-300 via-care-400 to-gold-300 bg-clip-text text-transparent">
                            Blog
                        </span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="mt-4 text-lg text-navy-200 max-w-2xl mx-auto"
                    >
                        Expert guidance, family support resources, and the latest news
                        from Zenith Assure Care Group.
                    </motion.p>
                </div>
            </section>

            {/* Category Filters */}
            <section className="bg-white border-b border-zenith-100 sticky top-0 z-30">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex gap-2 overflow-x-auto py-4 scrollbar-hide">
                        {CATEGORIES.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                                    activeCategory === cat
                                        ? "bg-zenith-500 text-white shadow-md"
                                        : "bg-zenith-50 text-navy-700 hover:bg-zenith-100"
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </section>

            {/* Blog Content */}
            <section className="bg-gradient-to-b from-zenith-50/50 to-white py-16 sm:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <Loader2 className="h-8 w-8 animate-spin text-zenith-500" />
                            <p className="text-sm text-navy-400">Loading articles...</p>
                        </div>
                    ) : posts.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center py-20 rounded-2xl border border-dashed border-zenith-200"
                        >
                            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-zenith-100 to-zenith-50 flex items-center justify-center mx-auto mb-4 shadow-sm">
                                <BookOpen className="h-8 w-8 text-zenith-400" />
                            </div>
                            <h3 className="font-display text-xl font-bold text-navy-900 mb-2">
                                No articles found
                            </h3>
                            <p className="text-navy-500">
                                {activeCategory !== "All"
                                    ? `No articles in "${activeCategory}" yet. Try another category.`
                                    : "Blog posts are coming soon. Check back later!"}
                            </p>
                        </motion.div>
                    ) : (
                        <>
                            {/* Featured Posts */}
                            {featuredPosts.length > 0 && (
                                <div className="mb-12">
                                    {featuredPosts.map((post, idx) => (
                                        <motion.div
                                            key={post.id}
                                            initial={{ opacity: 0, y: 24 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{
                                                duration: 0.5,
                                                delay: idx * 0.1,
                                            }}
                                            className="mb-6"
                                        >
                                            <Link href={`/blog/${post.slug}`}>
                                                <div className="group relative rounded-2xl border border-zenith-100 bg-white overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                                                    <div className="grid md:grid-cols-2">
                                                        <div className="relative aspect-[16/10] md:aspect-auto bg-gradient-to-br from-zenith-100 to-care-50">
                                                            {post.coverImage ? (
                                                                <Image
                                                                    src={post.coverImage}
                                                                    alt={post.title}
                                                                    fill
                                                                    className="object-cover"
                                                                />
                                                            ) : (
                                                                <div className="absolute inset-0 flex items-center justify-center">
                                                                    <BookOpen className="h-16 w-16 text-zenith-200" />
                                                                </div>
                                                            )}
                                                            <div className="absolute top-4 left-4">
                                                                <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-400 px-3 py-1 text-xs font-bold text-navy-900">
                                                                    <Sparkles className="h-3 w-3" />
                                                                    Featured
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div className="p-8 flex flex-col justify-center">
                                                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zenith-600 bg-zenith-50 rounded-full px-3 py-1 w-fit mb-4">
                                                                <Tag className="h-3 w-3" />
                                                                {post.category}
                                                            </span>
                                                            <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900 group-hover:text-zenith-600 transition-colors mb-3">
                                                                {post.title}
                                                            </h2>
                                                            <p className="text-navy-600 leading-relaxed mb-4 line-clamp-3">
                                                                {post.excerpt}
                                                            </p>
                                                            <div className="flex items-center gap-4 text-sm text-navy-400">
                                                                <span className="flex items-center gap-1">
                                                                    <Calendar className="h-3.5 w-3.5" />
                                                                    {new Date(
                                                                        post.createdAt
                                                                    ).toLocaleDateString("en-GB", {
                                                                        day: "numeric",
                                                                        month: "short",
                                                                        year: "numeric",
                                                                    })}
                                                                </span>
                                                                <span className="flex items-center gap-1">
                                                                    <Clock className="h-3.5 w-3.5" />
                                                                    {post.readingTime} min read
                                                                </span>
                                                            </div>
                                                            <div className="mt-5">
                                                                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-zenith-600 group-hover:gap-2.5 transition-all">
                                                                    Read Article
                                                                    <ArrowRight className="h-4 w-4" />
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Link>
                                        </motion.div>
                                    ))}
                                </div>
                            )}

                            {/* Regular Posts Grid */}
                            {regularPosts.length > 0 && (
                                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {regularPosts.map((post, idx) => (
                                        <motion.div
                                            key={post.id}
                                            initial={{ opacity: 0, y: 24 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{
                                                duration: 0.5,
                                                delay: Math.min(idx * 0.08, 0.4),
                                            }}
                                        >
                                            <Link href={`/blog/${post.slug}`}>
                                                <div className="group rounded-2xl border border-zenith-100 bg-white overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 h-full flex flex-col">
                                                    <div className="relative aspect-[16/10] bg-gradient-to-br from-zenith-100 to-care-50">
                                                        {post.coverImage ? (
                                                            <Image
                                                                src={post.coverImage}
                                                                alt={post.title}
                                                                fill
                                                                className="object-cover"
                                                            />
                                                        ) : (
                                                            <div className="absolute inset-0 flex items-center justify-center">
                                                                <BookOpen className="h-12 w-12 text-zenith-200" />
                                                            </div>
                                                        )}
                                                        <div className="absolute top-3 left-3">
                                                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-navy-900/70 backdrop-blur-sm rounded-full px-3 py-1">
                                                                <Tag className="h-3 w-3" />
                                                                {post.category}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="p-6 flex flex-col flex-1">
                                                        <h3 className="font-display text-lg font-bold text-navy-900 group-hover:text-zenith-600 transition-colors mb-2 line-clamp-2">
                                                            {post.title}
                                                        </h3>
                                                        <p className="text-navy-600 text-sm leading-relaxed mb-4 line-clamp-3 flex-1">
                                                            {post.excerpt}
                                                        </p>
                                                        <div className="flex items-center justify-between text-xs text-navy-400 pt-4 border-t border-zenith-100">
                                                            <span className="flex items-center gap-1">
                                                                <Calendar className="h-3 w-3" />
                                                                {new Date(
                                                                    post.createdAt
                                                                ).toLocaleDateString("en-GB", {
                                                                    day: "numeric",
                                                                    month: "short",
                                                                    year: "numeric",
                                                                })}
                                                            </span>
                                                            <span className="flex items-center gap-1">
                                                                <Clock className="h-3 w-3" />
                                                                {post.readingTime} min read
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Link>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </section>
        </>
    );
}
