"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
    ArrowLeft, Search, Users, Loader2, Filter,
    ChevronDown, UserPlus, Shield, ClipboardList,
    CheckCircle, XCircle, Clock, Briefcase,
} from "lucide-react";
import { STAFF_STATUSES, CONTRACT_TYPES, ONBOARDING_ITEMS } from "@/lib/staff";
import { motion } from "framer-motion";

interface StaffMember {
    id: string;
    staffNumber: string;
    firstName: string;
    lastName: string;
    title: string;
    email: string;
    phone: string;
    role: string;
    contractType: string;
    status: string;
    startDate: string | null;
    pvgVerified: boolean;
    ssscVerified: boolean;
    rightToWorkVerified: boolean;
    onboardingChecklist: string;
    createdAt: string;
    _count?: { documents: number };
}

function OnboardingProgress({ checklist }: { checklist: string }) {
    let parsed: Record<string, boolean> = {};
    try { parsed = JSON.parse(checklist || "{}"); } catch { /* empty */ }

    const total = ONBOARDING_ITEMS.length;
    const completed = Object.values(parsed).filter(Boolean).length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

    return (
        <div className="flex items-center gap-2">
            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden max-w-[100px]">
                <div
                    className={`h-full rounded-full transition-all ${pct === 100 ? "bg-green-500" : pct >= 50 ? "bg-yellow-500" : "bg-red-500"}`}
                    style={{ width: `${pct}%` }}
                />
            </div>
            <span className="text-xs font-medium text-navy-500">{completed}/{total}</span>
        </div>
    );
}

const ROLE_LABELS: Record<string, string> = {
    "care-assistant": "Care Assistant",
    "senior-care-assistant": "Senior Care Assistant",
    "team-leader": "Team Leader",
    "care-coordinator": "Care Coordinator",
    "registered-nurse": "Registered Nurse",
    "support-worker": "Support Worker",
    "admin-support": "Admin Support",
};

export default function StaffDirectoryPage() {
    const [staff, setStaff] = useState<StaffMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [roleFilter, setRoleFilter] = useState("all");

    useEffect(() => {
        fetchStaff();
    }, []);

    async function fetchStaff() {
        try {
            const res = await fetch("/api/staff");
            const data = await res.json();
            setStaff(Array.isArray(data) ? data : []);
        } catch { /* ignore */ }
        finally { setLoading(false); }
    }

    const availableRoles = useMemo(() => {
        const roles = new Set(staff.map((s) => s.role));
        return Array.from(roles).sort();
    }, [staff]);

    const filtered = useMemo(() => {
        return staff.filter((s) => {
            if (statusFilter !== "all" && s.status !== statusFilter) return false;
            if (roleFilter !== "all" && s.role !== roleFilter) return false;
            if (search) {
                const q = search.toLowerCase();
                const match = `${s.firstName} ${s.lastName} ${s.staffNumber} ${s.email}`.toLowerCase();
                if (!match.includes(q)) return false;
            }
            return true;
        });
    }, [staff, statusFilter, roleFilter, search]);

    const stats = useMemo(() => ({
        total: staff.length,
        active: staff.filter((s) => s.status === "active").length,
        onboarding: staff.filter((s) => s.status === "onboarding").length,
        compliant: staff.filter((s) => s.pvgVerified && s.ssscVerified && s.rightToWorkVerified).length,
    }), [staff]);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-navy-950 via-navy-900 to-zenith-900">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-care-500 to-care-600 flex items-center justify-center shadow-lg">
                    <ClipboardList className="h-7 w-7 text-white" />
                </div>
                <Loader2 className="h-7 w-7 animate-spin text-care-400" />
                <p className="text-navy-300 text-sm">Loading staff directory…</p>
            </div>
        );
    }

    return (
        <>
            <section className="page-header relative overflow-hidden">
                {/* Atmospheric depth */}
                <div className="gradient-mesh absolute inset-0 opacity-30" />
                <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-care-500/10 blur-3xl" />
                <div className="absolute -bottom-16 -left-16 h-72 w-72 rounded-full bg-zenith-500/8 blur-3xl" />

                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/admin"
                        className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white mb-6 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" /> Back to Dashboard
                    </Link>
                    {/* Section badge */}
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 mb-4 text-sm font-medium text-care-300 border border-white/15 backdrop-blur-sm">
                        <ClipboardList className="h-3.5 w-3.5" />
                        Staff Directory
                    </div>
                    <h1 className="font-display text-4xl sm:text-5xl font-bold">
                        Manage{" "}
                        <span className="bg-gradient-to-r from-care-300 via-zenith-400 to-gold-300 bg-clip-text text-transparent">
                            Staff
                        </span>
                    </h1>
                    <p className="mt-4 text-lg text-navy-200">
                        Manage staff records, documents, and onboarding compliance.
                    </p>
                </div>

                {/* SVG wave transition */}
                <div className="absolute bottom-0 left-0 right-0 overflow-hidden leading-none">
                    <svg viewBox="0 0 1440 60" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto" preserveAspectRatio="none">
                        <path d="M0 40L1440 40L1440 20C1200 60 960 60 720 40C480 20 240 0 0 20Z" fill="white" />
                    </svg>
                </div>
            </section>

            <section className="bg-white py-12 sm:py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Stat Cards */}
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {[
                            { label: "Total Staff", value: stats.total, icon: Users, gradient: "from-zenith-500 to-zenith-600" },
                            { label: "Active", value: stats.active, icon: CheckCircle, gradient: "from-green-500 to-green-600" },
                            { label: "Onboarding", value: stats.onboarding, icon: Clock, gradient: "from-yellow-500 to-yellow-600" },
                            { label: "Fully Compliant", value: stats.compliant, icon: Shield, gradient: "from-care-500 to-care-600" },
                        ].map((stat, i) => (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: i * 0.08 }}
                                className="rounded-2xl border border-zenith-100 p-6 hover:shadow-md hover:-translate-y-1.5 glow-hover transition-all"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${stat.gradient} text-white flex items-center justify-center`}>
                                        <stat.icon className="h-5 w-5" />
                                    </div>
                                </div>
                                <p className="text-3xl font-bold text-navy-900">{stat.value}</p>
                                <p className="text-sm text-navy-500 mt-1">{stat.label}</p>
                            </motion.div>
                        ))}
                    </div>

                    {/* Filters */}
                    <div className="flex flex-wrap gap-4 mb-8">
                        <div className="relative flex-1 min-w-[200px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400" />
                            <input
                                type="text"
                                placeholder="Search by name, staff number, or email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="input-focus-ring w-full pl-10 pr-4 py-3 rounded-xl text-sm text-navy-900"
                            />
                        </div>
                        <div className="relative">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400" />
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="input-focus-ring appearance-none pl-10 pr-10 py-3 rounded-xl text-sm text-navy-900 bg-white"
                            >
                                <option value="all">All Statuses</option>
                                {Object.entries(STAFF_STATUSES).map(([key, { label }]) => (
                                    <option key={key} value={key}>{label}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400 pointer-events-none" />
                        </div>
                        <div className="relative">
                            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400" />
                            <select
                                value={roleFilter}
                                onChange={(e) => setRoleFilter(e.target.value)}
                                className="input-focus-ring appearance-none pl-10 pr-10 py-3 rounded-xl text-sm text-navy-900 bg-white"
                            >
                                <option value="all">All Roles</option>
                                {availableRoles.map((r) => (
                                    <option key={r} value={r}>{ROLE_LABELS[r] || r}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400 pointer-events-none" />
                        </div>
                    </div>

                    {/* Results count */}
                    <p className="text-sm text-navy-500 mb-4">{filtered.length} staff member{filtered.length !== 1 ? "s" : ""}</p>

                    {/* Staff List */}
                    {filtered.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.4 }}
                            className="text-center py-20"
                        >
                            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-care-500 to-care-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
                                <Users className="h-10 w-10 text-white" />
                            </div>
                            <h3 className="font-display text-xl font-bold text-navy-900 mb-2">
                                {staff.length === 0 ? "No Staff Records Yet" : "No Results"}
                            </h3>
                            <p className="text-navy-500 max-w-md mx-auto">
                                {staff.length === 0
                                    ? "Convert approved applicants to staff members from the Applications page."
                                    : "Try adjusting your search or filters."}
                            </p>
                        </motion.div>
                    ) : (
                        <div className="space-y-3">
                            {filtered.map((s, idx) => {
                                const status = STAFF_STATUSES[s.status] || { label: s.status, color: "bg-gray-100 text-gray-600" };
                                const compliant = s.pvgVerified && s.ssscVerified && s.rightToWorkVerified;

                                return (
                                    <motion.div
                                        key={s.id}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.4) }}
                                    >
                                        <Link
                                            href={`/admin/staff/${s.id}`}
                                            className="flex items-center gap-4 rounded-2xl border border-zenith-100 p-5 hover:shadow-lg hover:border-zenith-300 hover:-translate-y-0.5 transition-all group"
                                        >
                                            {/* Avatar */}
                                            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-zenith-500 to-zenith-600 text-white flex items-center justify-center font-bold text-lg shrink-0">
                                                {s.firstName[0]}{s.lastName[0]}
                                            </div>

                                            {/* Info */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-3 flex-wrap">
                                                    <h3 className="font-display font-bold text-navy-900">
                                                        {s.title} {s.firstName} {s.lastName}
                                                    </h3>
                                                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${status.color}`}>
                                                        {status.label}
                                                    </span>
                                                    {compliant ? (
                                                        <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-green-100 text-green-700 flex items-center gap-1">
                                                            <Shield className="h-3 w-3" /> Compliant
                                                        </span>
                                                    ) : (
                                                        <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-red-100 text-red-700 flex items-center gap-1">
                                                            <XCircle className="h-3 w-3" /> Gaps
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-navy-500 mt-0.5">
                                                    {s.staffNumber} · {ROLE_LABELS[s.role] || s.role} · {CONTRACT_TYPES[s.contractType] || s.contractType}
                                                </p>
                                            </div>

                                            {/* Onboarding progress */}
                                            <div className="hidden sm:block">
                                                <p className="text-[10px] text-navy-400 mb-1">Onboarding</p>
                                                <OnboardingProgress checklist={s.onboardingChecklist} />
                                            </div>

                                            {/* Docs count */}
                                            <div className="hidden md:flex flex-col items-center text-center px-4">
                                                <p className="text-lg font-bold text-navy-900">{s._count?.documents || 0}</p>
                                                <p className="text-[10px] text-navy-400">Docs</p>
                                            </div>

                                            <ChevronDown className="h-5 w-5 text-navy-300 group-hover:text-zenith-500 -rotate-90 transition-colors shrink-0" />
                                        </Link>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>
        </>
    );
}
