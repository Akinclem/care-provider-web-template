"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    BookOpen,
    Save,
    Eye,
    Loader2,
    CheckCircle,
} from "lucide-react";
import { motion } from "framer-motion";

const CATEGORIES = [
    "Care Advice",
    "Family Support",
    "Industry News",
    "Company Updates",
];

function slugify(text: string): string {
    return text
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim();
}

export default function BlogEditorPageWrapper() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-zenith-400" /></div>}>
            <BlogEditorPage />
        </Suspense>
    );
}

function BlogEditorPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const editId = searchParams.get("id");

    const [loading, setLoading] = useState(!!editId);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [preview, setPreview] = useState(false);

    const [title, setTitle] = useState("");
    const [slug, setSlug] = useState("");
    const [excerpt, setExcerpt] = useState("");
    const [content, setContent] = useState("");
    const [category, setCategory] = useState("Care Advice");
    const [coverImage, setCoverImage] = useState("");
    const [tags, setTags] = useState("");
    const [seoTitle, setSeoTitle] = useState("");
    const [seoDescription, setSeoDescription] = useState("");
    const [readingTime, setReadingTime] = useState(5);
    const [published, setPublished] = useState(false);
    const [featured, setFeatured] = useState(false);
    const [slugManual, setSlugManual] = useState(false);

    useEffect(() => {
        if (editId) {
            fetch(`/api/blog/${editId}`)
                .then((r) => r.json())
                .then((post) => {
                    setTitle(post.title || "");
                    setSlug(post.slug || "");
                    setExcerpt(post.excerpt || "");
                    setContent(post.content || "");
                    setCategory(post.category || "Care Advice");
                    setCoverImage(post.coverImage || "");
                    setTags(post.tags ? JSON.parse(post.tags).join(", ") : "");
                    setSeoTitle(post.seoTitle || "");
                    setSeoDescription(post.seoDescription || "");
                    setReadingTime(post.readingTime || 5);
                    setPublished(post.published || false);
                    setFeatured(post.featured || false);
                    setSlugManual(true);
                })
                .catch(() => setError("Failed to load post."))
                .finally(() => setLoading(false));
        }
    }, [editId]);

    // Auto-generate slug from title
    useEffect(() => {
        if (!slugManual && title) {
            setSlug(slugify(title));
        }
    }, [title, slugManual]);

    async function handleSave() {
        if (!title || !slug || !excerpt || !content) {
            setError("Title, slug, excerpt, and content are required.");
            return;
        }

        setSaving(true);
        setError(null);

        const body = {
            title,
            slug,
            excerpt,
            content,
            category,
            coverImage: coverImage || null,
            tags: tags
                ? JSON.stringify(
                      tags
                          .split(",")
                          .map((t) => t.trim())
                          .filter(Boolean)
                  )
                : null,
            seoTitle: seoTitle || null,
            seoDescription: seoDescription || null,
            readingTime,
            published,
            featured,
        };

        try {
            const url = editId ? `/api/blog/${editId}` : "/api/blog";
            const method = editId ? "PATCH" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Failed to save.");
            }

            setSaved(true);
            setTimeout(() => setSaved(false), 3000);

            if (!editId) {
                const data = await res.json();
                router.push(`/admin/blog/editor?id=${data.id}`);
            }
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to save post."
            );
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return (
            <>
                <section className="page-header relative overflow-hidden">
                    <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <Loader2 className="h-8 w-8 animate-spin text-zenith-300" />
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
                        <svg viewBox="0 0 1440 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
                            <path d="M0 40L1440 40L1440 20C1440 20 1200 0 720 0C240 0 0 20 0 20L0 40Z" fill="white" />
                        </svg>
                    </div>
                </section>
                <section className="bg-white py-20">
                    <div className="flex justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-zenith-500" />
                    </div>
                </section>
            </>
        );
    }

    return (
        <>
            <section className="page-header relative overflow-hidden">
                <div className="absolute inset-0 gradient-mesh pointer-events-none" />
                <div className="absolute -top-20 right-0 w-[500px] h-[500px] bg-care-400/10 rounded-full blur-3xl animate-pulse-soft pointer-events-none" />
                <div className="absolute bottom-0 left-10 w-[350px] h-[350px] bg-zenith-500/8 rounded-full blur-3xl pointer-events-none" />
                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/admin/blog"
                        className="inline-flex items-center gap-1.5 text-sm text-zenith-300 hover:text-white mb-6 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" /> Blog Posts
                    </Link>
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-sm text-zenith-300 backdrop-blur-sm mb-4">
                        <BookOpen className="h-4 w-4" />
                        {editId ? "Edit Post" : "New Post"}
                    </div>
                    <h1 className="font-display text-4xl sm:text-5xl font-bold">
                        {editId ? "Edit" : "Create"}{" "}
                        <span className="bg-gradient-to-r from-zenith-300 via-care-400 to-gold-300 bg-clip-text text-transparent">
                            Article
                        </span>
                    </h1>
                </div>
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
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm mb-6"
                        >
                            {error}
                        </motion.div>
                    )}

                    {saved && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="rounded-xl bg-care-50 border border-care-200 p-4 text-care-700 text-sm mb-6 flex items-center gap-2"
                        >
                            <CheckCircle className="h-4 w-4" /> Post saved successfully!
                        </motion.div>
                    )}

                    {/* Preview Toggle */}
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex gap-2">
                            <button
                                onClick={() => setPreview(false)}
                                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                                    !preview
                                        ? "bg-zenith-500 text-white"
                                        : "bg-zenith-50 text-navy-700 hover:bg-zenith-100"
                                }`}
                            >
                                Editor
                            </button>
                            <button
                                onClick={() => setPreview(true)}
                                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                                    preview
                                        ? "bg-zenith-500 text-white"
                                        : "bg-zenith-50 text-navy-700 hover:bg-zenith-100"
                                }`}
                            >
                                <Eye className="h-4 w-4" /> Preview
                            </button>
                        </div>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-zenith-500 to-zenith-600 text-white hover:from-zenith-600 hover:to-zenith-700 transition-all shadow-md disabled:opacity-60"
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="h-4 w-4" /> Save Post
                                </>
                            )}
                        </button>
                    </div>

                    {preview ? (
                        /* Preview Mode */
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="rounded-2xl border border-zenith-100 p-8"
                        >
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zenith-600 bg-zenith-50 rounded-full px-3 py-1 mb-4">
                                {category}
                            </span>
                            <h1 className="font-display text-3xl font-bold text-navy-900 mb-4">
                                {title || "Untitled Post"}
                            </h1>
                            <p className="text-navy-500 italic mb-6">
                                {excerpt || "No excerpt provided."}
                            </p>
                            <div
                                className="prose prose-lg max-w-none prose-headings:font-display prose-headings:text-navy-900 prose-p:text-navy-700 prose-p:leading-relaxed prose-a:text-zenith-600 prose-li:text-navy-700 prose-strong:text-navy-900"
                                dangerouslySetInnerHTML={{
                                    __html: content || "<p>No content yet.</p>",
                                }}
                            />
                        </motion.div>
                    ) : (
                        /* Editor Mode */
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="space-y-6"
                        >
                            {/* Title */}
                            <div>
                                <label className="block text-sm font-semibold text-navy-900 mb-2">
                                    Title <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    className="input-focus-ring w-full rounded-xl px-4 py-3 text-navy-900"
                                    placeholder="Enter post title..."
                                />
                            </div>

                            {/* Slug */}
                            <div>
                                <label className="block text-sm font-semibold text-navy-900 mb-2">
                                    Slug <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={slug}
                                    onChange={(e) => {
                                        setSlug(e.target.value);
                                        setSlugManual(true);
                                    }}
                                    className="input-focus-ring w-full rounded-xl px-4 py-3 text-navy-900 font-mono text-sm"
                                    placeholder="post-url-slug"
                                />
                                <p className="text-xs text-navy-400 mt-1">
                                    Auto-generated from title. Edit to customise.
                                </p>
                            </div>

                            {/* Category & Reading Time */}
                            <div className="grid sm:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-semibold text-navy-900 mb-2">
                                        Category
                                    </label>
                                    <select
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        className="input-focus-ring w-full rounded-xl px-4 py-3 text-navy-900"
                                    >
                                        {CATEGORIES.map((c) => (
                                            <option key={c} value={c}>
                                                {c}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-navy-900 mb-2">
                                        Reading Time (minutes)
                                    </label>
                                    <input
                                        type="number"
                                        value={readingTime}
                                        onChange={(e) =>
                                            setReadingTime(Number(e.target.value) || 5)
                                        }
                                        min={1}
                                        max={60}
                                        className="input-focus-ring w-full rounded-xl px-4 py-3 text-navy-900"
                                    />
                                </div>
                            </div>

                            {/* Cover Image */}
                            <div>
                                <label className="block text-sm font-semibold text-navy-900 mb-2">
                                    Cover Image URL
                                </label>
                                <input
                                    type="text"
                                    value={coverImage}
                                    onChange={(e) => setCoverImage(e.target.value)}
                                    className="input-focus-ring w-full rounded-xl px-4 py-3 text-navy-900"
                                    placeholder="/images/blog/your-image.jpg"
                                />
                            </div>

                            {/* Excerpt */}
                            <div>
                                <label className="block text-sm font-semibold text-navy-900 mb-2">
                                    Excerpt <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    value={excerpt}
                                    onChange={(e) => setExcerpt(e.target.value)}
                                    rows={3}
                                    className="input-focus-ring w-full rounded-xl px-4 py-3 text-navy-900 resize-y"
                                    placeholder="A brief summary of the post..."
                                />
                            </div>

                            {/* Content */}
                            <div>
                                <label className="block text-sm font-semibold text-navy-900 mb-2">
                                    Content (HTML) <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    value={content}
                                    onChange={(e) => setContent(e.target.value)}
                                    rows={20}
                                    className="input-focus-ring w-full rounded-xl px-4 py-3 text-navy-900 font-mono text-sm resize-y"
                                    placeholder="<h2>Your Article</h2><p>Write your content here...</p>"
                                />
                            </div>

                            {/* Tags */}
                            <div>
                                <label className="block text-sm font-semibold text-navy-900 mb-2">
                                    Tags
                                </label>
                                <input
                                    type="text"
                                    value={tags}
                                    onChange={(e) => setTags(e.target.value)}
                                    className="input-focus-ring w-full rounded-xl px-4 py-3 text-navy-900"
                                    placeholder="tag1, tag2, tag3 (comma separated)"
                                />
                            </div>

                            {/* SEO */}
                            <div className="rounded-2xl border border-zenith-100 p-6">
                                <h3 className="font-display text-lg font-bold text-navy-900 mb-4">
                                    SEO Settings
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-semibold text-navy-900 mb-2">
                                            SEO Title
                                        </label>
                                        <input
                                            type="text"
                                            value={seoTitle}
                                            onChange={(e) => setSeoTitle(e.target.value)}
                                            className="input-focus-ring w-full rounded-xl px-4 py-3 text-navy-900"
                                            placeholder="Custom title for search engines..."
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-navy-900 mb-2">
                                            SEO Description
                                        </label>
                                        <textarea
                                            value={seoDescription}
                                            onChange={(e) =>
                                                setSeoDescription(e.target.value)
                                            }
                                            rows={2}
                                            className="input-focus-ring w-full rounded-xl px-4 py-3 text-navy-900 resize-y"
                                            placeholder="Custom meta description for search engines..."
                                        />
                                        <p className="text-xs text-navy-400 mt-1">
                                            {seoDescription.length}/160 characters recommended
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Publish Settings */}
                            <div className="rounded-2xl border border-zenith-100 p-6">
                                <h3 className="font-display text-lg font-bold text-navy-900 mb-4">
                                    Publishing
                                </h3>
                                <div className="flex flex-col sm:flex-row gap-6">
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={published}
                                            onChange={(e) => setPublished(e.target.checked)}
                                            className="h-5 w-5 rounded border-zenith-300 text-zenith-600 focus:ring-zenith-500"
                                        />
                                        <span className="text-sm font-semibold text-navy-900">
                                            Published
                                        </span>
                                    </label>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={featured}
                                            onChange={(e) => setFeatured(e.target.checked)}
                                            className="h-5 w-5 rounded border-zenith-300 text-gold-500 focus:ring-gold-500"
                                        />
                                        <span className="text-sm font-semibold text-navy-900">
                                            Featured
                                        </span>
                                    </label>
                                </div>
                            </div>

                            {/* Save Button */}
                            <div className="flex justify-end pt-4">
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="inline-flex items-center gap-1.5 px-8 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-zenith-500 to-zenith-600 text-white hover:from-zenith-600 hover:to-zenith-700 transition-all shadow-md disabled:opacity-60"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />{" "}
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="h-4 w-4" /> Save Post
                                        </>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    )}
                </div>
            </section>
        </>
    );
}
