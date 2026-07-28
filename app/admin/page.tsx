"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
    Users, Star, FileText, Calendar, TrendingUp, BarChart3,
    ArrowRight, Loader2, LogOut, LayoutDashboard, PenSquare, MessageSquare, UserCog, Briefcase
} from "lucide-react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { csrfFetch } from "@/lib/client-csrf";

function AnimatedCount({ value }: { value: number | string }) {
    const [display, setDisplay] = useState(0);
    const isNum = typeof value === "number";
    const ref = useRef(false);

    useEffect(() => {
        if (!isNum || ref.current) return;
        ref.current = true;
        const target = value as number;
        const duration = 1200;
        const start = performance.now();
        const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(eased * target));
            if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }, [value, isNum]);

    if (!isNum) return <>{value}</>;
    return <>{display}</>;
}

interface Stats {
    applications: {
        total: number;
        new: number;
        shortlisted: number;
        interviewBooked: number;
    };
    reviews: {
        total: number;
        approved: number;
        approvalRate: number;
        averageRating: number;
        ratingDistribution: { rating: number; count: number }[];
    };
    messages: {
        total: number;
        new: number;
    };
}

export default function AdminPage() {
    const router = useRouter();
    const [stats, setStats] = useState<Stats | null>(null);
    const [user, setUser] = useState<{ id: string; role: string; name: string } | null>(null);
    const [loading, setLoading] = useState(true);

    async function handleLogout() {
        await csrfFetch("/api/auth/logout", { method: "POST" });
        router.push("/admin/login");
    }

    useEffect(() => {
        Promise.all([
            fetch("/api/admin/stats").then((r) => r.json()),
            fetch("/api/auth/check").then((r) => r.json())
        ])
            .then(([statsData, authData]) => {
                setStats(statsData);
                if (authData?.user) setUser(authData.user);
            })
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-navy-950 via-navy-900 to-CareBusiness-900">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-CareBusiness-500 to-CareBusiness-600 flex items-center justify-center shadow-lg">
                    <LayoutDashboard className="h-7 w-7 text-white" />
                </div>
                <Loader2 className="h-7 w-7 animate-spin text-CareBusiness-400" />
                <p className="text-navy-300 text-sm">Loading dashboard…</p>
            </div>
        );
    }

    if (!stats || ('error' in stats) || !stats.applications) {
        return (
            <div className="min-h-screen flex items-center justify-center text-navy-500 flex-col gap-4">
                <p>Failed to load dashboard data: {stats && 'error' in stats ? String(stats.error) : "Unknown error"}</p>
                <button onClick={() => window.location.reload()} className="px-4 py-2 bg-CareBusiness-500 text-white rounded-lg">Try Again</button>
            </div>
        );
    }

    const maxRatingCount = Math.max(
        ...stats.reviews.ratingDistribution.map((d) => d.count),
        1
    );

    return (
        <>
            <section className="page-header relative overflow-hidden">
                {/* Atmospheric depth */}
                <div className="absolute inset-0 gradient-mesh pointer-events-none" />
                <div className="absolute -top-20 right-0 w-[600px] h-[600px] bg-CareBusiness-500/10 rounded-full blur-3xl animate-pulse-soft pointer-events-none" />
                <div className="absolute bottom-0 left-10 w-[400px] h-[400px] bg-care-500/8 rounded-full blur-3xl pointer-events-none" />
                <div className="relative mx-auto max-w-site px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between">
                        <div>
                            {/* Section badge */}
                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-sm text-CareBusiness-300 backdrop-blur-sm mb-4">
                                <LayoutDashboard className="h-4 w-4" />
                                Admin Portal
                            </div>
                            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white">
                                CareBusiness Dashboard,{" "}
                                <span className="bg-gradient-to-r from-CareBusiness-300 via-care-400 to-gold-300 bg-clip-text text-transparent">
                                    {user?.name || "Admin"}
                                </span>
                            </h1>
                            <p className="mt-4 text-lg text-navy-200">
                                Role: <span className="font-semibold text-CareBusiness-300">{user?.role?.replace(/_/g, " ")}</span>
                            </p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="inline-flex items-center gap-2 rounded-xl border-2 border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 hover:border-white/40 transition-all"
                        >
                            <LogOut className="h-4 w-4" />
                            Logout
                        </button>
                    </div>
                </div>
                {/* SVG wave */}
                <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
                    <svg viewBox="0 0 1440 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
                        <path d="M0 40L1440 40L1440 20C1440 20 1200 0 720 0C240 0 0 20 0 20L0 40Z" fill="white" />
                    </svg>
                </div>
            </section>

            <section className="bg-white py-12 sm:py-16">
                <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
                    {/* Stat Cards */}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                        {[
                            {
                                label: "Total Applications",
                                value: stats.applications.total,
                                icon: FileText,
                                gradient: "from-CareBusiness-500 to-CareBusiness-600",
                            },
                            {
                                label: "New Applications",
                                value: stats.applications.new,
                                icon: Users,
                                gradient: "from-care-500 to-care-600",
                            },
                            {
                                label: "Interviews Booked",
                                value: stats.applications.interviewBooked,
                                icon: Calendar,
                                gradient: "from-sunset-500 to-gold-500",
                            },
                            {
                                label: "Avg Review Rating",
                                value: stats.reviews.averageRating > 0 ? `${stats.reviews.averageRating}/5` : "N/A",
                                icon: Star,
                                gradient: "from-gold-400 to-sunset-500",
                            },
                            {
                                label: "New Messages",
                                value: stats.messages?.new || 0,
                                icon: MessageSquare,
                                gradient: "from-blue-500 to-indigo-600",
                            },
                        ].map((stat, i) => (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: i * 0.08, ease: [0.25, 0.1, 0.25, 1] }}
                                className="rounded-2xl border border-CareBusiness-100 p-6 hover:shadow-xl hover:-translate-y-1.5 hover:border-CareBusiness-200 transition-all duration-300 glow-hover"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${stat.gradient} text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
                                        <stat.icon className="h-5 w-5" />
                                    </div>
                                </div>
                                <p className="text-3xl font-bold text-navy-900">
                                    <AnimatedCount value={typeof stat.value === "number" ? stat.value : stat.value} />
                                </p>
                                <p className="text-sm text-navy-500 mt-1">{stat.label}</p>
                            </motion.div>
                        ))}
                    </div>

                    <div className="grid lg:grid-cols-2 gap-8">
                        {/* Approval Rate */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
                            className="rounded-2xl border border-CareBusiness-100 p-8 hover:shadow-lg transition-all duration-300"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-care-500 to-care-600 text-white flex items-center justify-center">
                                    <TrendingUp className="h-5 w-5" />
                                </div>
                                <h3 className="font-display text-xl font-bold text-navy-900">
                                    Customer Approval Rate
                                </h3>
                            </div>

                            <div className="flex items-center gap-8">
                                {/* Circular gauge */}
                                <div className="relative h-40 w-40 shrink-0">
                                    <svg className="h-40 w-40 -rotate-90" viewBox="0 0 120 120">
                                        <circle
                                            cx="60"
                                            cy="60"
                                            r="52"
                                            fill="none"
                                            stroke="#e5e7eb"
                                            strokeWidth="12"
                                        />
                                        <circle
                                            cx="60"
                                            cy="60"
                                            r="52"
                                            fill="none"
                                            stroke="url(#gaugeGrad)"
                                            strokeWidth="12"
                                            strokeLinecap="round"
                                            strokeDasharray={`${(stats.reviews.approvalRate / 100) * 327} 327`}
                                        />
                                        <defs>
                                            <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                                <stop offset="0%" stopColor="#0ea5e9" />
                                                <stop offset="100%" stopColor="#22c55e" />
                                            </linearGradient>
                                        </defs>
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        <span className="text-3xl font-bold text-navy-900">
                                            {stats.reviews.approvalRate}%
                                        </span>
                                        <span className="text-xs text-navy-500">Approved</span>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <p className="text-sm text-navy-600">
                                        <span className="font-bold text-navy-900">{stats.reviews.approved}</span> of{" "}
                                        <span className="font-bold text-navy-900">{stats.reviews.total}</span> reviews approved
                                    </p>
                                    <p className="text-sm text-navy-600">
                                        Average rating:{" "}
                                        <span className="font-bold text-navy-900">
                                            {stats.reviews.averageRating || "N/A"}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </motion.div>

                        {/* Rating Distribution */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.45, ease: [0.25, 0.1, 0.25, 1] }}
                            className="rounded-2xl border border-CareBusiness-100 p-8 hover:shadow-lg transition-all duration-300"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-gold-400 to-sunset-500 text-white flex items-center justify-center">
                                    <BarChart3 className="h-5 w-5" />
                                </div>
                                <h3 className="font-display text-xl font-bold text-navy-900">
                                    Rating Distribution
                                </h3>
                            </div>
                            <div className="space-y-3">
                                {stats.reviews.ratingDistribution
                                    .slice()
                                    .reverse()
                                    .map((d) => (
                                        <div key={d.rating} className="flex items-center gap-3">
                                            <div className="flex items-center gap-1 w-20 shrink-0">
                                                <span className="text-sm font-semibold text-navy-700">{d.rating}</span>
                                                <Star className="h-3.5 w-3.5 text-gold-400 fill-gold-400" />
                                            </div>
                                            <div className="flex-1 h-6 bg-CareBusiness-50 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-gold-400 to-sunset-500 rounded-full transition-all duration-500"
                                                    style={{
                                                        width: `${maxRatingCount > 0 ? (d.count / maxRatingCount) * 100 : 0}%`,
                                                    }}
                                                />
                                            </div>
                                            <span className="text-sm font-medium text-navy-500 w-8 text-right">
                                                {d.count}
                                            </span>
                                        </div>
                                    ))}
                            </div>
                        </motion.div>
                    </div>

                    <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { href: "/admin/applications", label: "Manage Applications", sub: "Review and shortlist candidates", icon: FileText, gradient: "from-CareBusiness-500 to-CareBusiness-600", roles: ["SUPER_ADMIN", "SERVICE_MANAGER", "DEPUTY_MANAGER", "CARE_COORDINATOR"] },
                            { href: "/admin/reviews", label: "Manage Reviews", sub: "Approve, feature, and respond to reviews", icon: Star, gradient: "from-gold-400 to-sunset-500", roles: ["SUPER_ADMIN", "SERVICE_MANAGER", "DEPUTY_MANAGER", "CARE_COORDINATOR", "QA_MANAGER"] },
                            { href: "/admin/messages", label: "Message Inbox", sub: "Read and reply to contact enquiries", icon: MessageSquare, gradient: "from-blue-500 to-indigo-600", roles: ["SUPER_ADMIN", "SERVICE_MANAGER", "DEPUTY_MANAGER", "CARE_COORDINATOR"] },
                            { href: "/admin/blog", label: "Blog Management", sub: "Create, edit, and publish blog posts", icon: PenSquare, gradient: "from-CareBusiness-400 to-CareBusiness-600", roles: ["SUPER_ADMIN", "SERVICE_MANAGER", "DEPUTY_MANAGER", "QA_MANAGER"] },
                            { href: "/admin/careers", label: "Manage Careers", sub: "Manage job listings and requirements", icon: Briefcase, gradient: "from-care-500 to-care-600", roles: ["SUPER_ADMIN"] },
                            { href: "/admin/audit", label: "Audit Log", sub: "View system audit trail", icon: Users, gradient: "from-slate-500 to-slate-600", roles: ["SUPER_ADMIN"] },
                            { href: "/admin/staff", label: "Care Staff HR Directory", sub: "Converted staff onboarding & compliance", icon: Users, gradient: "from-blue-600 to-indigo-700", roles: ["SUPER_ADMIN", "SERVICE_MANAGER", "DEPUTY_MANAGER", "CARE_COORDINATOR"] },
                            { href: "/admin/users", label: "Admin Portal Accounts", sub: "Create & manage system login access", icon: UserCog, gradient: "from-purple-500 to-purple-700", roles: ["SUPER_ADMIN"] },
                        ]
                            .filter(link => !user || link.roles.includes(user.role))
                            .map((link, i) => (
                                <motion.button
                                    key={link.href}
                                    onClick={() => router.push(link.href)}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: 0.55 + i * 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                                    className="w-full flex items-center justify-between rounded-2xl border border-CareBusiness-100 p-6 hover:shadow-xl hover:-translate-y-1 hover:border-CareBusiness-300 transition-all duration-300 group glow-hover"
                                >
                                    <div className="flex items-center gap-4 text-left">
                                        <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${link.gradient} text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300`}>
                                            <link.icon className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <h3 className="font-display text-lg font-bold text-navy-900">{link.label}</h3>
                                            <p className="text-sm text-navy-500">{link.sub}</p>
                                        </div>
                                    </div>
                                    <ArrowRight className="h-5 w-5 text-navy-300 group-hover:text-CareBusiness-500 group-hover:translate-x-1 transition-all" />
                                </motion.button>
                            ))}
                    </div>
                </div>
            </section>
        </>
    );
}

