"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    BookOpen,
    Search,
    Plus,
    Eye,
    EyeOff,
    Sparkles,
    Star,
    Trash2,
    Pencil,
    Loader2,
    Calendar,
    Tag,
} from "lucide-react";
import { motion } from "framer-motion";

interface BlogPost {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    category: string;
    published: boolean;
    featured: boolean;
    readingTime: number;
    createdAt: string;
}

export default function BlogAdminPage() {
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<"all" | "published" | "draft">("all");

    useEffect(() => {
        fetchPosts();
    }, []);

    async function fetchPosts() {
        try {
            const res = await fetch("/api/blog?all=true");
            const data = await res.json();
            setPosts(data);
        } catch {
            /* ignore */
        } finally {
            setLoading(false);
        }
    }

    // Seed posts if none exist
    async function seedPosts() {
        try {
            const res = await fetch("/api/blog/seed");
            const data = await res.json();
            if (data.seeded) {
                fetchPosts();
            }
        } catch {
            /* ignore */
        }
    }

    async function togglePublish(id: string, published: boolean) {
        try {
            const res = await fetch(`/api/blog/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ published: !published }),
            });
            if (res.ok) {
                const updated = await res.json();
                setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updated } : p)));
            }
        } catch {
            /* ignore */
        }
    }

    async function toggleFeatured(id: string, featured: boolean) {
        try {
            const res = await fetch(`/api/blog/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ featured: !featured }),
            });
            if (res.ok) {
                const updated = await res.json();
                setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updated } : p)));
            }
        } catch {
            /* ignore */
        }
    }

    async function deletePost(id: string) {
        if (!confirm("Are you sure you want to delete this blog post?")) return;
        try {
            const res = await fetch(`/api/blog/${id}`, { method: "DELETE" });
            if (res.ok) {
                setPosts((prev) => prev.filter((p) => p.id !== id));
            }
        } catch {
            /* ignore */
        }
    }

    const filtered = posts.filter((p) => {
        const matchSearch =
            search === "" ||
            p.title.toLowerCase().includes(search.toLowerCase()) ||
            p.category.toLowerCase().includes(search.toLowerCase());
        const matchFilter =
            filter === "all" ||
            (filter === "published" && p.published) ||
            (filter === "draft" && !p.published);
        return matchSearch && matchFilter;
    });

    const publishedCount = posts.filter((p) => p.published).length;
    const draftCount = posts.filter((p) => !p.published).length;

    return (
        <>
            <section className="page-header relative overflow-hidden">
                {/* Atmospheric depth */}
                <div className="absolute inset-0 gradient-mesh pointer-events-none" />
                <div className="absolute -top-20 right-0 w-[500px] h-[500px] bg-care-400/10 rounded-full blur-3xl animate-pulse-soft pointer-events-none" />
                <div className="absolute bottom-0 left-10 w-[350px] h-[350px] bg-zenith-500/8 rounded-full blur-3xl pointer-events-none" />
                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/admin"
                        className="inline-flex items-center gap-1.5 text-sm text-zenith-300 hover:text-white mb-6 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" /> Dashboard
                    </Link>
                    {/* Section badge */}
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-sm text-zenith-300 backdrop-blur-sm mb-4">
                        <BookOpen className="h-4 w-4" />
                        Blog Management
                    </div>
                    <h1 className="font-display text-4xl sm:text-5xl font-bold">
                        Blog{" "}
                        <span className="bg-gradient-to-r from-zenith-300 via-care-400 to-gold-300 bg-clip-text text-transparent">
                            Posts
                        </span>
                    </h1>
                    <p className="mt-4 text-lg text-navy-200">
                        {posts.length} total &middot; {publishedCount} published &middot;{" "}
                        {draftCount} drafts
                    </p>
                </div>
                {/* SVG wave */}
                <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
                    <svg
                        viewBox="0 0 1440 40"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="w-full"
                    >
                        <path
                            d="M0 40L1440 40L1440 20C1440 20 1200 0 720 0C240 0 0 20 0 20L0 40Z"
                            fill="white"
                        />
                    </svg>
                </div>
            </section>

            <section className="bg-white py-10 sm:py-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Toolbar */}
                    <div className="flex flex-col sm:flex-row gap-4 mb-8">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400" />
                            <input
                                type="text"
                                placeholder="Search posts..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="input-focus-ring w-full pl-11 pr-4 py-3 rounded-xl text-navy-900"
                            />
                        </div>
                        <div className="flex gap-2">
                            {(["all", "published", "draft"] as const).map((f) => (
                                <button
                                    type="button"
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={`px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                                        filter === f
                                            ? "bg-zenith-500 text-white"
                                            : "bg-zenith-50 text-navy-700 hover:bg-zenith-100"
                                    }`}
                                >
                                    {f.charAt(0).toUpperCase() + f.slice(1)}
                                </button>
                            ))}
                            <Link
                                href="/admin/blog/editor"
                                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-zenith-500 to-zenith-600 text-white hover:from-zenith-600 hover:to-zenith-700 transition-all shadow-md"
                            >
                                <Plus className="h-4 w-4" /> New Post
                            </Link>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-zenith-400 to-care-500 flex items-center justify-center shadow-lg">
                                <BookOpen className="h-6 w-6 text-white" />
                            </div>
                            <Loader2 className="h-6 w-6 animate-spin text-zenith-500" />
                            <p className="text-sm text-navy-400">Loading posts...</p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center py-20 rounded-2xl border border-dashed border-zenith-200"
                        >
                            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-zenith-100 to-zenith-50 flex items-center justify-center mx-auto mb-4 shadow-sm">
                                <BookOpen className="h-8 w-8 text-zenith-400" />
                            </div>
                            <h3 className="font-display text-xl font-bold text-navy-900 mb-2">
                                No blog posts found
                            </h3>
                            <p className="text-navy-500 mb-6">
                                {posts.length === 0
                                    ? "Get started by seeding some sample posts or creating your first article."
                                    : "Try adjusting your search or filter."}
                            </p>
                            {posts.length === 0 && (
                                <div className="flex items-center justify-center gap-3">
                                    <button
                                        type="button"
                                        onClick={seedPosts}
                                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-care-50 text-care-700 hover:bg-care-100 transition-colors"
                                    >
                                        <Sparkles className="h-4 w-4" /> Seed Sample Posts
                                    </button>
                                    <Link
                                        href="/admin/blog/editor"
                                        className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-semibold bg-zenith-500 text-white hover:bg-zenith-600 transition-colors"
                                    >
                                        <Plus className="h-4 w-4" /> Create Post
                                    </Link>
                                </div>
                            )}
                        </motion.div>
                    ) : (
                        <div className="space-y-3">
                            {filtered.map((post, idx) => (
                                <motion.div
                                    key={post.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: 0.35,
                                        delay: Math.min(idx * 0.04, 0.4),
                                        ease: [0.25, 0.1, 0.25, 1],
                                    }}
                                    className={`rounded-2xl border p-5 hover:shadow-md hover:-translate-y-0.5 transition-all ${
                                        post.published
                                            ? "border-care-200 bg-care-50/30"
                                            : "border-zenith-100 bg-white"
                                    }`}
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                                                <span className="inline-flex items-center gap-1 text-xs font-semibold bg-zenith-50 text-zenith-700 rounded-full px-2.5 py-0.5">
                                                    <Tag className="h-3 w-3" />
                                                    {post.category}
                                                </span>
                                                {post.published ? (
                                                    <span className="text-xs px-2 py-0.5 rounded-full bg-care-100 text-care-700 font-semibold">
                                                        Published
                                                    </span>
                                                ) : (
                                                    <span className="text-xs px-2 py-0.5 rounded-full bg-navy-100 text-navy-600 font-semibold">
                                                        Draft
                                                    </span>
                                                )}
                                                {post.featured && (
                                                    <span className="text-xs px-2 py-0.5 rounded-full bg-gold-100 text-gold-700 font-semibold flex items-center gap-1">
                                                        <Star className="h-3 w-3" /> Featured
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="font-display font-bold text-navy-900 mb-1">
                                                {post.title}
                                            </h3>
                                            <p className="text-sm text-navy-500 line-clamp-1">
                                                {post.excerpt}
                                            </p>
                                            <p className="text-xs text-navy-400 mt-2 flex items-center gap-3">
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="h-3 w-3" />
                                                    {new Date(post.createdAt).toLocaleDateString(
                                                        "en-GB",
                                                        {
                                                            day: "numeric",
                                                            month: "short",
                                                            year: "numeric",
                                                        }
                                                    )}
                                                </span>
                                                <span>{post.readingTime} min read</span>
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <Link
                                                href={`/admin/blog/editor?id=${post.id}`}
                                                className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-zenith-50 text-zenith-700 hover:bg-zenith-100 transition-colors"
                                            >
                                                <Pencil className="h-3.5 w-3.5" /> Edit
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    togglePublish(post.id, post.published)
                                                }
                                                className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                                                    post.published
                                                        ? "bg-red-50 text-red-600 hover:bg-red-100"
                                                        : "bg-care-50 text-care-700 hover:bg-care-100"
                                                }`}
                                            >
                                                {post.published ? (
                                                    <>
                                                        <EyeOff className="h-3.5 w-3.5" />{" "}
                                                        Unpublish
                                                    </>
                                                ) : (
                                                    <>
                                                        <Eye className="h-3.5 w-3.5" /> Publish
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleFeatured(post.id, post.featured)
                                                }
                                                className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                                                    post.featured
                                                        ? "bg-gold-400 text-navy-900"
                                                        : "bg-gold-50 text-gold-700 hover:bg-gold-100"
                                                }`}
                                            >
                                                <Star className="h-3.5 w-3.5" />
                                                {post.featured ? "Unfeature" : "Feature"}
                                            </button>
                                            <button
                                                type="button"
                                                title="Delete post"
                                                onClick={() => deletePost(post.id)}
                                                className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </>
    );
}
