"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
    ArrowLeft, Star, Search, CheckCircle, XCircle, Sparkles,
    Loader2, X, Trash2, Download,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Review {
    id: string;
    reviewerName: string;
    relationship: string;
    rating: number;
    title: string | null;
    content: string;
    approved: boolean;
    featured: boolean;
    adminReply: string | null;
    createdAt: string;
}

export default function ReviewsAdminPage() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<"all" | "pending" | "approved">("all");
    const [selected, setSelected] = useState<Review | null>(null);

    useEffect(() => {
        fetchReviews();
    }, []);

    async function fetchReviews() {
        try {
            const res = await fetch("/api/reviews");
            const data = await res.json();
            setReviews(data);
        } catch {
            /* ignore */
        } finally {
            setLoading(false);
        }
    }

    async function updateReview(id: string, updates: Record<string, unknown>) {
        try {
            const res = await fetch(`/api/reviews/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updates),
            });
            if (res.ok) {
                const updated = await res.json();
                setReviews((prev) => prev.map((r) => (r.id === id ? updated : r)));
                if (selected?.id === id) setSelected(updated);
            }
        } catch {
            /* ignore */
        }
    }

    async function deleteReview(id: string) {
        if (!confirm("Are you sure you want to delete this review?")) return;
        try {
            const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
            if (res.ok) {
                setReviews((prev) => prev.filter((r) => r.id !== id));
                if (selected?.id === id) setSelected(null);
            }
        } catch {
            /* ignore */
        }
    }

    function exportReviews() {
        const header = "Name,Relationship,Rating,Title,Review,Approved,Date\n";
        const rows = reviews
            .map((r) =>
                [
                    `"${r.reviewerName}"`,
                    `"${r.relationship}"`,
                    r.rating,
                    `"${r.title || ""}"`,
                    `"${r.content.replace(/"/g, '""')}"`,
                    r.approved ? "Yes" : "No",
                    new Date(r.createdAt).toLocaleDateString("en-GB"),
                ].join(",")
            )
            .join("\n");

        const blob = new Blob([header + rows], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `zenith-reviews-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }

    const filtered = reviews.filter((r) => {
        const matchSearch =
            search === "" ||
            r.reviewerName.toLowerCase().includes(search.toLowerCase()) ||
            r.content.toLowerCase().includes(search.toLowerCase());
        const matchFilter =
            filter === "all" ||
            (filter === "pending" && !r.approved) ||
            (filter === "approved" && r.approved);
        return matchSearch && matchFilter;
    });

    const pendingCount = reviews.filter((r) => !r.approved).length;

    return (
        <>
            <section className="page-header relative overflow-hidden">
                {/* Atmospheric depth */}
                <div className="absolute inset-0 gradient-mesh pointer-events-none" />
                <div className="absolute -top-20 right-0 w-[500px] h-[500px] bg-gold-400/10 rounded-full blur-3xl animate-pulse-soft pointer-events-none" />
                <div className="absolute bottom-0 left-10 w-[350px] h-[350px] bg-zenith-500/8 rounded-full blur-3xl pointer-events-none" />
                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/admin"
                        className="inline-flex items-center gap-1.5 text-sm text-zenith-300 hover:text-white mb-6 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" /> Dashboard
                    </Link>
                    {/* Section badge */}
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-sm text-gold-300 backdrop-blur-sm mb-4">
                        <Star className="h-4 w-4" />
                        Review Moderation
                    </div>
                    <h1 className="font-display text-4xl sm:text-5xl font-bold">
                        Customer{" "}
                        <span className="bg-gradient-to-r from-gold-300 via-sunset-400 to-care-300 bg-clip-text text-transparent">
                            Reviews
                        </span>
                    </h1>
                    <p className="mt-4 text-lg text-navy-200">
                        {reviews.length} total &middot; {pendingCount} pending approval
                    </p>
                </div>
                {/* SVG wave */}
                <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
                    <svg viewBox="0 0 1440 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
                        <path d="M0 40L1440 40L1440 20C1440 20 1200 0 720 0C240 0 0 20 0 20L0 40Z" fill="white" />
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
                                placeholder="Search reviews..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="input-focus-ring w-full pl-11 pr-4 py-3 rounded-xl text-navy-900"
                            />
                        </div>
                        <div className="flex gap-2">
                            {(["all", "pending", "approved"] as const).map((f) => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={`px-4 py-3 rounded-xl text-sm font-semibold transition-all ${filter === f
                                        ? "bg-zenith-500 text-white"
                                        : "bg-zenith-50 text-navy-700 hover:bg-zenith-100"
                                        }`}
                                >
                                    {f.charAt(0).toUpperCase() + f.slice(1)}
                                    {f === "pending" && pendingCount > 0 && (
                                        <span className="ml-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold">
                                            {pendingCount}
                                        </span>
                                    )}
                                </button>
                            ))}
                            <button
                                onClick={exportReviews}
                                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl text-sm font-semibold bg-navy-50 text-navy-700 hover:bg-navy-100 transition-all"
                            >
                                <Download className="h-4 w-4" /> Export CSV
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-gold-400 to-sunset-500 flex items-center justify-center shadow-lg">
                                <Star className="h-6 w-6 text-white" />
                            </div>
                            <Loader2 className="h-6 w-6 animate-spin text-gold-500" />
                            <p className="text-sm text-navy-400">Loading reviews…</p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center py-20 rounded-2xl border border-dashed border-zenith-200"
                        >
                            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-gold-100 to-gold-50 flex items-center justify-center mx-auto mb-4 shadow-sm">
                                <Star className="h-8 w-8 text-gold-400" />
                            </div>
                            <h3 className="font-display text-xl font-bold text-navy-900 mb-2">No reviews found</h3>
                            <p className="text-navy-500">Try adjusting your search or filter.</p>
                        </motion.div>
                    ) : (
                        <div className="space-y-3">
                            {filtered.map((review, idx) => (
                                <motion.div
                                    key={review.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.4), ease: [0.25, 0.1, 0.25, 1] }}
                                    className={`rounded-2xl border p-5 hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer ${review.approved
                                        ? "border-care-200 bg-care-50/30"
                                        : "border-zenith-100"
                                        }`}
                                    onClick={() => setSelected(review)}
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <div className="flex gap-0.5">
                                                    {Array.from({ length: 5 }, (_, i) => (
                                                        <Star
                                                            key={i}
                                                            className={`h-4 w-4 ${i < review.rating
                                                                ? "text-gold-400 fill-gold-400"
                                                                : "text-navy-200"
                                                                }`}
                                                        />
                                                    ))}
                                                </div>
                                                {review.approved && (
                                                    <span className="text-xs px-2 py-0.5 rounded-full bg-care-100 text-care-700 font-semibold">
                                                        Approved
                                                    </span>
                                                )}
                                                {review.featured && (
                                                    <span className="text-xs px-2 py-0.5 rounded-full bg-gold-100 text-gold-700 font-semibold flex items-center gap-1">
                                                        <Sparkles className="h-3 w-3" /> Featured
                                                    </span>
                                                )}
                                            </div>
                                            {review.title && (
                                                <h3 className="font-semibold text-navy-900 mb-1">{review.title}</h3>
                                            )}
                                            <p className="text-sm text-navy-600 line-clamp-2">{review.content}</p>
                                            <p className="text-xs text-navy-400 mt-2">
                                                {review.reviewerName} &middot; {review.relationship} &middot;{" "}
                                                {new Date(review.createdAt).toLocaleDateString("en-GB", {
                                                    day: "numeric",
                                                    month: "short",
                                                    year: "numeric",
                                                })}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    updateReview(review.id, { approved: !review.approved });
                                                }}
                                                className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${review.approved
                                                    ? "bg-red-50 text-red-600 hover:bg-red-100"
                                                    : "bg-care-50 text-care-700 hover:bg-care-100"
                                                    }`}
                                            >
                                                {review.approved ? (
                                                    <>
                                                        <XCircle className="h-3.5 w-3.5" /> Unapprove
                                                    </>
                                                ) : (
                                                    <>
                                                        <CheckCircle className="h-3.5 w-3.5" /> Approve
                                                    </>
                                                )}
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    deleteReview(review.id);
                                                }}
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

            {/* Detail Modal */}
            <AnimatePresence>
                {selected && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 backdrop-blur-sm p-4"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.97, y: 16 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.97, y: 16 }}
                            transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
                        >
                            <div className="sticky top-0 bg-white border-b border-zenith-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
                                <h2 className="font-display text-xl font-bold text-navy-900">
                                    Review Detail
                                </h2>
                                <button
                                    onClick={() => setSelected(null)}
                                    className="p-2 hover:bg-zenith-50 rounded-lg transition-colors"
                                >
                                    <X className="h-5 w-5 text-navy-500" />
                                </button>
                            </div>

                            <div className="p-6 space-y-5">
                                <div className="flex gap-0.5 mb-1">
                                    {Array.from({ length: 5 }, (_, i) => (
                                        <Star
                                            key={i}
                                            className={`h-5 w-5 ${i < selected.rating
                                                ? "text-gold-400 fill-gold-400"
                                                : "text-navy-200"
                                                }`}
                                        />
                                    ))}
                                </div>

                                {selected.title && (
                                    <h3 className="font-display text-lg font-bold text-navy-900">
                                        {selected.title}
                                    </h3>
                                )}

                                <p className="text-navy-700 leading-relaxed">{selected.content}</p>

                                <div className="grid grid-cols-2 gap-4 border-t border-zenith-100 pt-5">
                                    <div>
                                        <p className="text-xs text-navy-400 font-medium">Name</p>
                                        <p className="text-sm font-semibold text-navy-900">{selected.reviewerName}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-navy-400 font-medium">Relationship</p>
                                        <p className="text-sm text-navy-900">{selected.relationship}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-navy-400 font-medium">Date</p>
                                        <p className="text-sm text-navy-900">
                                            {new Date(selected.createdAt).toLocaleDateString("en-GB", {
                                                day: "numeric",
                                                month: "long",
                                                year: "numeric",
                                            })}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-navy-400 font-medium">Status</p>
                                        <p className="text-sm text-navy-900">
                                            {selected.approved ? "Approved" : "Pending"}
                                        </p>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="border-t border-zenith-100 pt-5 space-y-4">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() =>
                                                updateReview(selected.id, { approved: !selected.approved })
                                            }
                                            className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${selected.approved
                                                ? "bg-red-50 text-red-700 hover:bg-red-100"
                                                : "bg-care-500 text-white hover:bg-care-600"
                                                }`}
                                        >
                                            {selected.approved ? "Unapprove" : "Approve"}
                                        </button>
                                        <button
                                            onClick={() =>
                                                updateReview(selected.id, { featured: !selected.featured })
                                            }
                                            className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${selected.featured
                                                ? "bg-gold-400 text-navy-900"
                                                : "bg-gold-50 text-gold-700 hover:bg-gold-100"
                                                }`}
                                        >
                                            {selected.featured ? "Unfeature" : "Feature"}
                                        </button>
                                    </div>

                                    <div>
                                        <label className="block text-xs text-navy-400 font-medium mb-1">
                                            Admin Reply
                                        </label>
                                        <textarea
                                            rows={3}
                                            defaultValue={selected.adminReply || ""}
                                            onBlur={(e) =>
                                                updateReview(selected.id, { adminReply: e.target.value })
                                            }
                                            className="input-focus-ring w-full rounded-xl px-4 py-3 text-sm text-navy-900 outline-none resize-y"
                                            placeholder="Reply to this review (visible to the public)..."
                                        />
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
