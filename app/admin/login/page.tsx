"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Loader2, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

export default function AdminLoginPage() {
    const router = useRouter();
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password }),
            });

            if (res.ok) {
                router.push("/admin");
                router.refresh();
            } else {
                const data = await res.json();
                setError(data.error || "Invalid password.");
            }
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-navy-950 via-navy-900 to-zenith-900 px-4 relative overflow-hidden">
            {/* Atmospheric blur blobs */}
            <div className="absolute inset-0 gradient-mesh pointer-events-none" />
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-zenith-500/10 rounded-full blur-3xl animate-pulse-soft pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-care-500/8 rounded-full blur-3xl animate-pulse-soft pointer-events-none" />
            {/* Dot grid texture */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "32px 32px" }} />

            <motion.div
                className="w-full max-w-md relative z-10"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
            >
                <div className="bg-white rounded-2xl shadow-2xl p-8">
                    <div className="text-center mb-8">
                        <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-zenith-500 to-zenith-600 text-white flex items-center justify-center shadow-lg mb-4">
                            <Lock className="h-7 w-7" />
                        </div>
                        <h1 className="font-display text-2xl font-bold text-navy-900">
                            Admin Login
                        </h1>
                        <p className="mt-1 text-sm text-navy-500">
                            Enter your admin password to continue.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {error && (
                            <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                                <AlertCircle className="h-4 w-4 shrink-0" />
                                {error}
                            </div>
                        )}

                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-semibold text-navy-700 mb-1.5"
                            >
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                autoFocus
                                className="w-full rounded-xl border border-navy-200 px-4 py-3 text-navy-900 placeholder:text-navy-400 focus:border-zenith-500 focus:ring-2 focus:ring-zenith-500/20 outline-none transition"
                                placeholder="Enter admin password"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-shimmer w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-zenith-500 to-zenith-600 px-6 py-3.5 font-semibold text-white hover:from-zenith-600 hover:to-zenith-700 hover:-translate-y-0.5 transition-all shadow-md shadow-zenith-500/25 hover:shadow-lg hover:shadow-zenith-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0"
                        >
                            {loading ? (
                                <Loader2 className="h-5 w-5 animate-spin" />
                            ) : (
                                <Lock className="h-5 w-5" />
                            )}
                            {loading ? "Signing in..." : "Sign In"}
                        </button>
                    </form>
                </div>
            </motion.div>
        </div >
    );
}
