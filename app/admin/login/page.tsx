"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Loader2, AlertCircle, Eye, EyeOff, Mail } from "lucide-react";
import { motion } from "framer-motion";

export default function AdminLoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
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
                body: JSON.stringify({ email, password }),
            });

            if (res.ok) {
                router.push("/admin");
                router.refresh();
            } else {
                const data = await res.json();
                setError(data.error || "Invalid email or password.");
            }
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-navy-950 via-navy-900 to-CareBusiness-900 px-4 relative overflow-hidden">
            {/* Atmospheric blur blobs */}
            <div className="absolute inset-0 gradient-mesh pointer-events-none" />
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-CareBusiness-500/10 rounded-full blur-3xl animate-pulse-soft pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-care-500/8 rounded-full blur-3xl animate-pulse-soft pointer-events-none" />
            {/* Dot grid texture */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none dot-grid" aria-hidden="true" />

            <motion.div
                className="w-full max-w-md relative z-10"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
            >
                <div className="bg-white rounded-2xl shadow-2xl p-8">
                    <div className="text-center mb-8">
                        <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-CareBusiness-500 to-CareBusiness-600 text-white flex items-center justify-center shadow-lg mb-4">
                            <Lock className="h-7 w-7" />
                        </div>
                        <h1 className="font-display text-2xl font-bold text-navy-900">
                            Admin Login
                        </h1>
                        <p className="mt-1 text-sm text-navy-500">
                            Enter your email and password to continue.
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
                                htmlFor="email"
                                className="block text-sm font-semibold text-navy-700 mb-1.5"
                            >
                                Email Address
                            </label>
                            <div className="relative">
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    autoFocus
                                    className="w-full rounded-xl border border-navy-200 pl-11 pr-4 py-3 text-navy-900 placeholder:text-navy-400 focus:border-CareBusiness-500 focus:ring-2 focus:ring-CareBusiness-500/20 outline-none transition"
                                    placeholder="manager@carebusiness.co.uk"
                                />
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-navy-400">
                                    <Mail className="h-5 w-5" />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-semibold text-navy-700 mb-1.5"
                            >
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-navy-200 pl-4 pr-12 py-3 text-navy-900 placeholder:text-navy-400 focus:border-CareBusiness-500 focus:ring-2 focus:ring-CareBusiness-500/20 outline-none transition"
                                    placeholder="Enter admin password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 px-3 flex items-center text-navy-400 hover:text-navy-600 transition"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-shimmer w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-6 py-3.5 font-semibold text-white hover:from-CareBusiness-600 hover:to-CareBusiness-700 hover:-translate-y-0.5 transition-all shadow-md shadow-CareBusiness-500/25 hover:shadow-lg hover:shadow-CareBusiness-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:translate-y-0"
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
        </div>
    );
}
