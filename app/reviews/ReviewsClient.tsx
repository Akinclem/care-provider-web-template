"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Star, Send, CheckCircle, Loader2, Quote } from "lucide-react";
import { HoneypotField } from "@/components/ui/HoneypotField";
import { ScrollReveal, ScrollRevealGroup, ScrollRevealItem } from "@/components/ui/ScrollReveal";

interface Review {
    id: string;
    reviewerName: string;
    relationship: string;
    rating: number;
    title: string | null;
    content: string;
    createdAt: string;
}

const RELATIONSHIPS = [
    "Family Member",
    "Client",
    "Friend of Client",
    "Professional Partner",
    "Other",
];

function StarRating({
    rating,
    onRate,
    interactive = false,
}: {
    rating: number;
    onRate?: (r: number) => void;
    interactive?: boolean;
}) {
    const [hover, setHover] = useState(0);

    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    disabled={!interactive}
                    onClick={() => onRate?.(star)}
                    onMouseEnter={() => interactive && setHover(star)}
                    onMouseLeave={() => interactive && setHover(0)}
                    className={interactive ? "cursor-pointer" : "cursor-default"}
                >
                    <Star
                        className={`h-5 w-5 transition-all duration-200 ${star <= (hover || rating)
                            ? "text-gold-400 fill-gold-400 scale-110"
                            : "text-navy-200"
                            }`}
                    />
                </button>
            ))}
        </div>
    );
}

export default function ReviewsClient() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [rating, setRating] = useState(0);

    useEffect(() => {
        fetch("/api/reviews?approved=true")
            .then((r) => r.json())
            .then(setReviews)
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (rating === 0) {
            setError("Please select a star rating.");
            return;
        }

        setSubmitting(true);
        setError(null);

        const form = e.currentTarget;
        const formData = new FormData(form);

        const body = {
            reviewerName: formData.get("reviewerName"),
            relationship: formData.get("relationship"),
            rating,
            title: formData.get("title"),
            content: formData.get("content"),
        };

        try {
            const res = await fetch("/api/reviews", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Something went wrong");
            }

            setSubmitted(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to submit. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    const averageRating =
        reviews.length > 0
            ? Math.round(
                (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10
            ) / 10
            : 0;

    return (
        <>
            <section className="page-header">
                <div className="relative mx-auto max-w-site px-4 sm:px-6 lg:px-8 text-center">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="font-display text-4xl sm:text-5xl font-bold text-white"
                    >
                        Client Reviews
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="mt-4 text-lg text-navy-200 max-w-2xl mx-auto"
                    >
                        Hear from the families and individuals we support. Your feedback helps us
                        continuously improve our care services.
                    </motion.p>
                </div>
            </section>

            {/* Stats */}
            {reviews.length > 0 && (
                <section className="bg-white py-12 border-b border-CareBusiness-100">
                    <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
                        <ScrollRevealGroup className="flex flex-col sm:flex-row items-center justify-center gap-8" staggerDelay={0.15}>
                            <ScrollRevealItem>
                                <div className="text-center">
                                    <div className="text-5xl font-bold bg-gradient-to-r from-CareBusiness-600 to-care-500 bg-clip-text text-transparent">{averageRating}</div>
                                    <div className="mt-1 flex justify-center">
                                        <StarRating rating={Math.round(averageRating)} />
                                    </div>
                                    <p className="mt-1 text-sm text-navy-500">Average Rating</p>
                                </div>
                            </ScrollRevealItem>
                            <div className="h-16 w-px bg-CareBusiness-200 hidden sm:block" />
                            <ScrollRevealItem>
                                <div className="text-center">
                                    <div className="text-5xl font-bold bg-gradient-to-r from-CareBusiness-600 to-care-500 bg-clip-text text-transparent">{reviews.length}</div>
                                    <p className="mt-2 text-sm text-navy-500">Verified Reviews</p>
                                </div>
                            </ScrollRevealItem>
                            <div className="h-16 w-px bg-CareBusiness-200 hidden sm:block" />
                            <ScrollRevealItem>
                                <div className="text-center">
                                    <div className="text-5xl font-bold bg-gradient-to-r from-care-500 to-gold-400 bg-clip-text text-transparent">
                                        {reviews.length > 0
                                            ? Math.round(
                                                (reviews.filter((r) => r.rating >= 4).length / reviews.length) * 100
                                            )
                                            : 0}
                                        %
                                    </div>
                                    <p className="mt-2 text-sm text-navy-500">Would Recommend</p>
                                </div>
                            </ScrollRevealItem>
                        </ScrollRevealGroup>
                    </div>
                </section>
            )}

            {/* Reviews list */}
            <section className="bg-gradient-to-b from-CareBusiness-50/50 to-white py-16 sm:py-20">
                <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
                    {loading ? (
                        <div className="flex justify-center py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-CareBusiness-500" />
                        </div>
                    ) : reviews.length > 0 ? (
                        <ScrollRevealGroup className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" staggerDelay={0.08}>
                            {reviews.map((review) => (
                                <ScrollRevealItem key={review.id}>
                                    <div className="gradient-border-card bg-white rounded-2xl p-7 border border-CareBusiness-100 hover:shadow-lg hover:border-CareBusiness-300 transition-all duration-300 group">
                                        <div className="flex items-start justify-between mb-4">
                                            <StarRating rating={review.rating} />
                                            <Quote className="h-5 w-5 text-CareBusiness-200 group-hover:text-CareBusiness-400 transition-colors" />
                                        </div>
                                        {review.title && (
                                            <h3 className="font-display text-lg font-bold text-navy-900 mb-2">
                                                {review.title}
                                            </h3>
                                        )}
                                        <p className="text-navy-600 text-sm leading-relaxed">{review.content}</p>
                                        <div className="mt-5 pt-4 border-t border-CareBusiness-100">
                                            <p className="font-semibold text-navy-900 text-sm">{review.reviewerName}</p>
                                            <p className="text-xs text-navy-400 mt-0.5">{review.relationship}</p>
                                        </div>
                                    </div>
                                </ScrollRevealItem>
                            ))}
                        </ScrollRevealGroup>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-navy-500 text-lg">
                                No reviews yet. Be the first to share your experience!
                            </p>
                        </div>
                    )}
                </div>
            </section>

            {/* Submit a Review */}
            <section className="bg-white py-16 sm:py-20 border-t border-CareBusiness-100">
                <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
                    <ScrollReveal className="text-center mb-10">
                        <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
                            Leave a <span className="bg-gradient-to-r from-gold-400 to-sunset-500 bg-clip-text text-transparent">Review</span>
                        </h2>
                        <p className="mt-4 text-navy-600 text-lg">
                            Your feedback helps other families make informed decisions and helps us improve.
                        </p>
                    </ScrollReveal>

                    {submitted ? (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center"
                        >
                            <div className="mx-auto h-20 w-20 rounded-full bg-care-100 flex items-center justify-center mb-6">
                                <CheckCircle className="h-10 w-10 text-care-600" />
                            </div>
                            <h3 className="font-display text-2xl font-bold text-navy-900">Thank You!</h3>
                            <p className="mt-3 text-navy-600">
                                Your review has been submitted and will be published after approval.
                            </p>
                        </motion.div>
                    ) : (
                        <ScrollReveal>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm"
                                    >
                                        {error}
                                    </motion.div>
                                )}
                                <HoneypotField />

                                <div className="grid sm:grid-cols-2 gap-5">
                                    <div>
                                        <label htmlFor="reviewerName" className="block text-sm font-semibold text-navy-900 mb-2">
                                            Your Name <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            id="reviewerName"
                                            name="reviewerName"
                                            type="text"
                                            required
                                            className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 transition-all"
                                            placeholder="Your name"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="relationship" className="block text-sm font-semibold text-navy-900 mb-2">
                                            Your Relationship <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            id="relationship"
                                            name="relationship"
                                            required
                                            className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 transition-all"
                                        >
                                            <option value="">Select...</option>
                                            {RELATIONSHIPS.map((r) => (
                                                <option key={r} value={r}>{r}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-semibold text-navy-900 mb-2">
                                        Rating <span className="text-red-500">*</span>
                                    </label>
                                    <StarRating rating={rating} onRate={setRating} interactive />
                                </div>

                                <div>
                                    <label htmlFor="title" className="block text-sm font-semibold text-navy-900 mb-2">
                                        Review Title
                                    </label>
                                    <input
                                        id="title"
                                        name="title"
                                        type="text"
                                        className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 transition-all"
                                        placeholder="Summarise your experience..."
                                    />
                                </div>

                                <div>
                                    <label htmlFor="content" className="block text-sm font-semibold text-navy-900 mb-2">
                                        Your Review <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        id="content"
                                        name="content"
                                        rows={5}
                                        required
                                        className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 transition-all resize-y"
                                        placeholder="Share your experience with Care Business Group..."
                                    />
                                </div>

                                <motion.button
                                    type="submit"
                                    disabled={submitting}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full btn-shimmer rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-7 py-4 font-semibold text-white hover:from-CareBusiness-600 hover:to-CareBusiness-700 transition-all shadow-md hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {submitting ? (
                                        <>
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="h-5 w-5" />
                                            Submit Review
                                        </>
                                    )}
                                </motion.button>
                            </form>
                        </ScrollReveal>
                    )}
                </div>
            </section>
        </>
    );
}
