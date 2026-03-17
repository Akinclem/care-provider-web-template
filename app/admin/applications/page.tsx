"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
    ArrowLeft, Search, FileText, Download, Calendar,
    ChevronDown, Loader2, Eye, X, BarChart3, CheckCircle,
    XCircle, AlertTriangle, Filter, TrendingUp, Users,
    Shield, Car, Clock, GraduationCap, Briefcase, Heart,
    Send, RotateCw, Mail, ExternalLink, UserPlus,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

interface ReferenceRequest {
    id: string;
    applicationId: string;
    applicantName: string;
    applicantRole: string;
    refereeName: string;
    refereeEmail: string;
    refereePhone: string | null;
    refereeOrg: string;
    refereeRelation: string;
    isEmployer: boolean;
    token: string;
    status: string;
    expiresAt: string;
    sentAt: string | null;
    openedAt: string | null;
    completedAt: string | null;
    reminderSentAt: string | null;
    reminderCount: number;
    jobTitle: string | null;
    employmentStartDate: string | null;
    employmentEndDate: string | null;
    reasonForLeaving: string | null;
    dutiesDescription: string | null;
    attendanceRating: string | null;
    punctualityRating: string | null;
    competenceRating: string | null;
    conductRating: string | null;
    teamworkRating: string | null;
    reliabilityRating: string | null;
    wouldReemploy: string | null;
    safeguardingConcerns: boolean | null;
    safeguardingDetails: string | null;
    disciplinaryActions: boolean | null;
    disciplinaryDetails: string | null;
    suitableForVulnerableAdults: string | null;
    overallRecommendation: string | null;
    additionalComments: string | null;
    refereeSignature: string | null;
    refereeConfirmDate: string | null;
    createdAt: string;
}

const REF_STATUS: Record<string, { label: string; color: string }> = {
    pending: { label: "Pending", color: "bg-gray-100 text-gray-600" },
    sent: { label: "Sent", color: "bg-blue-100 text-blue-700" },
    opened: { label: "Opened", color: "bg-yellow-100 text-yellow-700" },
    completed: { label: "Completed", color: "bg-green-100 text-green-700" },
    expired: { label: "Expired", color: "bg-red-100 text-red-700" },
};

const RATING_LABELS: Record<string, string> = {
    excellent: "Excellent",
    good: "Good",
    fair: "Fair",
    poor: "Poor",
};

const RATING_COLORS: Record<string, string> = {
    excellent: "bg-green-100 text-green-700",
    good: "bg-blue-100 text-blue-700",
    fair: "bg-yellow-100 text-yellow-700",
    poor: "bg-red-100 text-red-700",
};

interface Application {
    id: string;
    role: string;
    title: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    nationality: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    postcode: string;
    rightToWork: boolean;
    rightToWorkType: string | null;
    visaExpiryDate: string | null;
    shareCode: string | null;
    pvgMember: boolean;
    pvgWillingToApply: boolean;
    pvgMembershipNumber: string | null;
    pvgUpdateService: boolean;
    ssscRegistered: boolean;
    ssscNumber: string | null;
    ssscWillingToReg: boolean;
    nmcRegistered: boolean;
    nmcPinNumber: string | null;
    qualifications: string | null;
    yearsExperience: number;
    experienceDetails: string | null;
    employmentHistory: string | null;
    references: string | null;
    hasDrivingLicense: boolean;
    hasOwnVehicle: boolean;
    availableDays: string | null;
    availableShifts: string | null;
    weeklyHours: string | null;
    earliestStartDate: string | null;
    fitForRole: boolean;
    healthConditions: string | null;
    coverLetter: string | null;
    cvFileName: string | null;
    cvFilePath: string | null;
    criminalConvictions: boolean;
    convictionDetails: string | null;
    gdprConsent: boolean;
    declarationSigned: boolean;
    dataRetentionConsent: boolean;
    atsScore: number;
    atsResult: string;
    atsBreakdown: string | null;
    autoScreened: boolean;
    screeningNotes: string | null;
    status: string;
    interviewDate: string | null;
    interviewNotes: string | null;
    adminNotes: string | null;
    createdAt: string;
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
    new: { label: "New", color: "bg-blue-100 text-blue-700" },
    reviewed: { label: "Reviewed", color: "bg-purple-100 text-purple-700" },
    shortlisted: { label: "Shortlisted", color: "bg-care-100 text-care-700" },
    interview_booked: { label: "Interview Booked", color: "bg-gold-100 text-gold-700" },
    offered: { label: "Offered", color: "bg-green-100 text-green-700" },
    rejected: { label: "Rejected", color: "bg-red-100 text-red-700" },
};

const ATS_RESULT_LABELS: Record<string, { label: string; color: string; icon: typeof CheckCircle }> = {
    pass: { label: "Pass", color: "bg-green-100 text-green-700", icon: CheckCircle },
    review: { label: "Review", color: "bg-yellow-100 text-yellow-700", icon: AlertTriangle },
    fail: { label: "Fail", color: "bg-red-100 text-red-700", icon: XCircle },
    pending: { label: "Pending", color: "bg-gray-100 text-gray-600", icon: Clock },
};

function ScoreBar({ score, label, max }: { score: number; label: string; max: number }) {
    const pct = max > 0 ? (score / max) * 100 : 0;
    const color = pct >= 70 ? "bg-green-500" : pct >= 40 ? "bg-yellow-500" : "bg-red-500";
    return (
        <div className="flex items-center gap-3">
            <span className="text-xs text-navy-500 w-28 shrink-0">{label}</span>
            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
            </div>
            <span className="text-xs font-semibold text-navy-700 w-12 text-right">{score}/{max}</span>
        </div>
    );
}

function parseJSON<T>(str: string | null, fallback: T): T {
    if (!str) return fallback;
    try { return JSON.parse(str); }
    catch { return fallback; }
}

export default function ApplicationsAdminPage() {
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [atsFilter, setAtsFilter] = useState("all");
    const [roleFilter, setRoleFilter] = useState("all");
    const [sortBy, setSortBy] = useState<"date" | "score">("date");
    const [selected, setSelected] = useState<Application | null>(null);
    const [updating, setUpdating] = useState(false);
    const [detailTab, setDetailTab] = useState<"overview" | "ats" | "details" | "history" | "references">("overview");
    const [references, setReferences] = useState<ReferenceRequest[]>([]);
    const [refsLoading, setRefsLoading] = useState(false);
    const [sendingRefs, setSendingRefs] = useState(false);
    const [viewingRef, setViewingRef] = useState<ReferenceRequest | null>(null);
    const [convertingToStaff, setConvertingToStaff] = useState(false);
    const staffRouter = useRouter();

    useEffect(() => {
        fetchApplications();
    }, []);

    async function fetchApplications() {
        try {
            const res = await fetch("/api/applications");
            const data = await res.json();
            setApplications(data);
        } catch {
            /* ignore */
        } finally {
            setLoading(false);
        }
    }

    async function fetchReferences(applicationId: string) {
        setRefsLoading(true);
        try {
            const res = await fetch(`/api/references?applicationId=${applicationId}`);
            const data = await res.json();
            setReferences(Array.isArray(data) ? data : []);
        } catch {
            setReferences([]);
        } finally {
            setRefsLoading(false);
        }
    }

    async function sendReferenceRequests(app: Application) {
        const refs = parseJSON<RefEntry[]>(app.references, []);
        if (refs.length === 0) return;
        setSendingRefs(true);
        try {
            const res = await fetch("/api/references", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    applicationId: app.id,
                    referees: refs.map((r) => ({
                        name: r.name,
                        email: r.email,
                        phone: r.phone,
                        organisation: r.organisation,
                        relationship: r.relationship,
                        isEmployer: r.isEmployer,
                    })),
                }),
            });
            if (res.ok) {
                fetchReferences(app.id);
            }
        } catch { /* ignore */ }
        finally { setSendingRefs(false); }
    }

    async function resendReference(refId: string, applicationId: string) {
        try {
            await fetch(`/api/references/${refId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "resend" }),
            });
            fetchReferences(applicationId);
        } catch { /* ignore */ }
    }

    async function updateApplication(
        id: string,
        updates: Record<string, unknown>
    ) {
        setUpdating(true);
        try {
            const res = await fetch(`/api/applications/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updates),
            });
            if (res.ok) {
                const updated = await res.json();
                setApplications((prev) =>
                    prev.map((a) => (a.id === id ? updated : a))
                );
                if (selected?.id === id) setSelected(updated);
            }
        } catch {
            /* ignore */
        } finally {
            setUpdating(false);
        }
    }

    // Available roles for filter
    const availableRoles = useMemo(() => {
        const roles = new Set(applications.map((a) => a.role));
        return Array.from(roles).sort();
    }, [applications]);

    // Stats
    const stats = useMemo(() => {
        const total = applications.length;
        const passed = applications.filter((a) => a.atsResult === "pass").length;
        const review = applications.filter((a) => a.atsResult === "review").length;
        const failed = applications.filter((a) => a.atsResult === "fail").length;
        const avgScore = total > 0 ? Math.round(applications.reduce((s, a) => s + a.atsScore, 0) / total) : 0;
        return { total, passed, review, failed, avgScore };
    }, [applications]);

    const filtered = useMemo(() => {
        let result = applications.filter((a) => {
            const matchSearch =
                search === "" ||
                `${a.firstName} ${a.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
                a.email.toLowerCase().includes(search.toLowerCase()) ||
                a.role.toLowerCase().includes(search.toLowerCase());
            const matchStatus = statusFilter === "all" || a.status === statusFilter;
            const matchAts = atsFilter === "all" || a.atsResult === atsFilter;
            const matchRole = roleFilter === "all" || a.role === roleFilter;
            return matchSearch && matchStatus && matchAts && matchRole;
        });

        if (sortBy === "score") {
            result = [...result].sort((a, b) => b.atsScore - a.atsScore);
        }

        return result;
    }, [applications, search, statusFilter, atsFilter, roleFilter, sortBy]);

    return (
        <>
            <section className="page-header relative overflow-hidden">
                {/* Atmospheric depth */}
                <div className="absolute inset-0 gradient-mesh pointer-events-none" />
                <div className="absolute -top-20 right-0 w-[500px] h-[500px] bg-zenith-500/10 rounded-full blur-3xl animate-pulse-soft pointer-events-none" />
                <div className="absolute bottom-0 left-10 w-[350px] h-[350px] bg-care-500/8 rounded-full blur-3xl pointer-events-none" />
                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/admin"
                        className="inline-flex items-center gap-1.5 text-sm text-zenith-300 hover:text-white mb-6 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" /> Dashboard
                    </Link>
                    {/* Section badge */}
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-sm text-zenith-300 backdrop-blur-sm mb-4">
                        <FileText className="h-4 w-4" />
                        Applicant Tracking System
                    </div>
                    <h1 className="font-display text-4xl sm:text-5xl font-bold">
                        ATS —{" "}
                        <span className="bg-gradient-to-r from-zenith-300 via-care-400 to-gold-300 bg-clip-text text-transparent">
                            Applications
                        </span>
                    </h1>
                    <p className="mt-4 text-lg text-navy-200">
                        {applications.length} total application{applications.length !== 1 ? "s" : ""} &middot; Applicant Tracking System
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

                    {/* ATS Stats Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
                        {[
                            { icon: Users, label: "Total", value: stats.total, border: "border-zenith-200", bg: "from-zenith-50 to-white", iconColor: "text-zenith-500", text: "text-navy-900" },
                            { icon: CheckCircle, label: "Passed", value: stats.passed, border: "border-green-200", bg: "from-green-50 to-white", iconColor: "text-green-500", text: "text-green-700" },
                            { icon: AlertTriangle, label: "Review", value: stats.review, border: "border-yellow-200", bg: "from-yellow-50 to-white", iconColor: "text-yellow-500", text: "text-yellow-700" },
                            { icon: XCircle, label: "Failed", value: stats.failed, border: "border-red-200", bg: "from-red-50 to-white", iconColor: "text-red-500", text: "text-red-700" },
                            { icon: TrendingUp, label: "Avg Score", value: `${stats.avgScore}/100`, border: "border-care-200", bg: "from-care-50 to-white", iconColor: "text-care-500", text: "text-care-700" },
                        ].map((s, i) => (
                            <motion.div
                                key={s.label}
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: i * 0.07, ease: [0.25, 0.1, 0.25, 1] }}
                                className={`bg-gradient-to-br ${s.bg} rounded-2xl border ${s.border} p-4 hover:-translate-y-1 hover:shadow-md transition-all duration-300`}
                            >
                                <div className="flex items-center gap-2 mb-1">
                                    <s.icon className={`h-4 w-4 ${s.iconColor}`} />
                                    <span className="text-xs font-medium text-navy-500">{s.label}</span>
                                </div>
                                <p className={`text-2xl font-bold ${s.text}`}>{s.value}</p>
                            </motion.div>
                        ))}
                    </div>

                    {/* Filters */}
                    <div className="flex flex-col sm:flex-row gap-3 mb-8">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400" />
                            <input
                                type="text"
                                placeholder="Search by name, email, or role..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="input-focus-ring w-full pl-11 pr-4 py-3 rounded-xl text-navy-900"
                            />
                        </div>
                        <div className="flex gap-2 flex-wrap">
                            <div className="relative">
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="appearance-none rounded-xl border border-zenith-200 px-4 py-3 pr-10 text-sm text-navy-900 focus:ring-2 focus:ring-zenith-500 focus:border-zenith-500 outline-none"
                                >
                                    <option value="all">All Statuses</option>
                                    {Object.entries(STATUS_LABELS).map(([key, { label }]) => (
                                        <option key={key} value={key}>{label}</option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400 pointer-events-none" />
                            </div>
                            <div className="relative">
                                <select
                                    value={atsFilter}
                                    onChange={(e) => setAtsFilter(e.target.value)}
                                    className="appearance-none rounded-xl border border-zenith-200 px-4 py-3 pr-10 text-sm text-navy-900 focus:ring-2 focus:ring-zenith-500 focus:border-zenith-500 outline-none"
                                >
                                    <option value="all">All ATS Results</option>
                                    <option value="pass">ATS Pass</option>
                                    <option value="review">ATS Review</option>
                                    <option value="fail">ATS Fail</option>
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400 pointer-events-none" />
                            </div>
                            <div className="relative">
                                <select
                                    value={roleFilter}
                                    onChange={(e) => setRoleFilter(e.target.value)}
                                    className="appearance-none rounded-xl border border-zenith-200 px-4 py-3 pr-10 text-sm text-navy-900 focus:ring-2 focus:ring-zenith-500 focus:border-zenith-500 outline-none"
                                >
                                    <option value="all">All Roles</option>
                                    {availableRoles.map((r) => <option key={r} value={r}>{r}</option>)}
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400 pointer-events-none" />
                            </div>
                            <button
                                onClick={() => setSortBy(sortBy === "date" ? "score" : "date")}
                                className="rounded-xl border border-zenith-200 px-4 py-3 text-sm text-navy-700 hover:bg-zenith-50 transition-colors flex items-center gap-1.5"
                            >
                                <Filter className="h-4 w-4" />
                                {sortBy === "date" ? "Sort by Score" : "Sort by Date"}
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-zenith-500 to-zenith-600 flex items-center justify-center shadow-lg">
                                <FileText className="h-6 w-6 text-white" />
                            </div>
                            <Loader2 className="h-6 w-6 animate-spin text-zenith-500" />
                            <p className="text-sm text-navy-400">Loading applications…</p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center py-20 rounded-2xl border border-dashed border-zenith-200"
                        >
                            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-zenith-100 to-zenith-50 flex items-center justify-center mx-auto mb-4 shadow-sm">
                                <Users className="h-8 w-8 text-zenith-400" />
                            </div>
                            <h3 className="font-display text-xl font-bold text-navy-900 mb-2">No applications found</h3>
                            <p className="text-navy-500">Try adjusting your search or filter criteria.</p>
                        </motion.div>
                    ) : (
                        <div className="space-y-3">
                            {filtered.map((app, idx) => {
                                const statusInfo = STATUS_LABELS[app.status] || STATUS_LABELS.new;
                                const atsInfo = ATS_RESULT_LABELS[app.atsResult] || ATS_RESULT_LABELS.pending;
                                const ATSIcon = atsInfo.icon;
                                return (
                                    <motion.div
                                        key={app.id}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.4), ease: [0.25, 0.1, 0.25, 1] }}
                                        className="rounded-2xl border border-zenith-100 p-5 hover:shadow-md hover:border-zenith-300 hover:-translate-y-0.5 transition-all cursor-pointer"
                                        onClick={() => { setSelected(app); setDetailTab("overview"); setReferences([]); setViewingRef(null); }}
                                    >
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 flex-wrap">
                                                    <h3 className="font-display text-lg font-bold text-navy-900">
                                                        {app.title} {app.firstName} {app.lastName}
                                                    </h3>
                                                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${statusInfo.color}`}>
                                                        {statusInfo.label}
                                                    </span>
                                                    <span className={`text-xs px-2.5 py-1 rounded-full font-semibold inline-flex items-center gap-1 ${atsInfo.color}`}>
                                                        <ATSIcon className="h-3 w-3" />
                                                        ATS: {app.atsScore}/100
                                                    </span>
                                                </div>
                                                <p className="text-sm text-navy-500 mt-1">
                                                    {app.role} &middot; {app.city}, {app.postcode} &middot; Applied{" "}
                                                    {new Date(app.createdAt).toLocaleDateString("en-GB", {
                                                        day: "numeric", month: "short", year: "numeric",
                                                    })}
                                                </p>
                                                <div className="flex items-center gap-3 mt-2 text-xs text-navy-400">
                                                    {app.yearsExperience > 0 && <span>{app.yearsExperience}yr exp</span>}
                                                    {app.pvgMember && <span className="text-green-600">PVG ✓</span>}
                                                    {app.ssscRegistered && <span className="text-green-600">SSSC ✓</span>}
                                                    {app.hasDrivingLicense && <span className="text-green-600">Driving ✓</span>}
                                                    {!app.rightToWork && <span className="text-red-600">No RTW ✗</span>}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                {/* ATS Score Indicator */}
                                                <div className={`h-12 w-12 rounded-full flex items-center justify-center text-sm font-bold ${app.atsScore >= 60 ? "bg-green-100 text-green-700" :
                                                    app.atsScore >= 40 ? "bg-yellow-100 text-yellow-700" :
                                                        "bg-red-100 text-red-700"
                                                    }`}>
                                                    {app.atsScore}
                                                </div>
                                                {app.cvFilePath && (
                                                    <a
                                                        href={app.cvFilePath}
                                                        download
                                                        onClick={(e) => e.stopPropagation()}
                                                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zenith-600 hover:text-zenith-700 bg-zenith-50 px-3 py-1.5 rounded-lg"
                                                    >
                                                        <Download className="h-3.5 w-3.5" /> CV
                                                    </a>
                                                )}
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); setSelected(app); setDetailTab("overview"); setReferences([]); setViewingRef(null); }}
                                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-600 hover:text-navy-900 bg-navy-50 px-3 py-1.5 rounded-lg"
                                                >
                                                    <Eye className="h-3.5 w-3.5" /> View
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* ══════ Detail Modal ══════ */}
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
                            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
                        >
                            <div className="sticky top-0 bg-white border-b border-zenith-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
                                <div>
                                    <h2 className="font-display text-xl font-bold text-navy-900">
                                        {selected.title} {selected.firstName} {selected.lastName}
                                    </h2>
                                    <p className="text-sm text-navy-500">{selected.role}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    {/* ATS Score Badge */}
                                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-bold ${selected.atsScore >= 60 ? "bg-green-100 text-green-700" :
                                        selected.atsScore >= 40 ? "bg-yellow-100 text-yellow-700" :
                                            "bg-red-100 text-red-700"
                                        }`}>
                                        <BarChart3 className="h-4 w-4" />
                                        ATS: {selected.atsScore}/100
                                    </div>
                                    <button
                                        onClick={() => setSelected(null)}
                                        className="p-2 hover:bg-zenith-50 rounded-lg transition-colors"
                                    >
                                        <X className="h-5 w-5 text-navy-500" />
                                    </button>
                                </div>
                            </div>

                            {/* Tabs */}
                            <div className="flex border-b border-zenith-100 px-6">
                                {(["overview", "ats", "details", "history", "references"] as const).map((tab) => (
                                    <button
                                        key={tab}
                                        onClick={() => {
                                            setDetailTab(tab);
                                            if (tab === "references" && selected && references.length === 0) {
                                                fetchReferences(selected.id);
                                            }
                                        }}
                                        className={`px-4 py-3 text-sm font-medium transition-all border-b-2 ${detailTab === tab
                                            ? "border-zenith-500 text-zenith-700"
                                            : "border-transparent text-navy-400 hover:text-navy-700"
                                            }`}
                                    >
                                        {tab === "overview" ? "Overview" : tab === "ats" ? "ATS Screening" : tab === "details" ? "Full Details" : tab === "history" ? "Employment History" : "References"}
                                    </button>
                                ))}
                            </div>

                            <div className="p-6">

                                {/* ── Overview Tab ── */}
                                {detailTab === "overview" && (
                                    <div className="space-y-6">
                                        <div className="grid sm:grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-xs text-navy-400 font-medium mb-1">Email</p>
                                                <p className="text-sm text-navy-900">{selected.email}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-navy-400 font-medium mb-1">Phone</p>
                                                <p className="text-sm text-navy-900">{selected.phone}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-navy-400 font-medium mb-1">Address</p>
                                                <p className="text-sm text-navy-900">{selected.address}, {selected.city}, {selected.postcode}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-navy-400 font-medium mb-1">Date of Birth</p>
                                                <p className="text-sm text-navy-900">{selected.dateOfBirth || "Not provided"}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-navy-400 font-medium mb-1">Nationality</p>
                                                <p className="text-sm text-navy-900">{selected.nationality}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-navy-400 font-medium mb-1">Years Experience</p>
                                                <p className="text-sm text-navy-900">{selected.yearsExperience} years</p>
                                            </div>
                                        </div>

                                        {/* Quick eligibility summary */}
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                            <div className={`rounded-xl p-3 text-center text-xs font-semibold ${selected.rightToWork ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                                                <Shield className="h-4 w-4 mx-auto mb-1" />
                                                Right to Work {selected.rightToWork ? "✓" : "✗"}
                                            </div>
                                            <div className={`rounded-xl p-3 text-center text-xs font-semibold ${selected.pvgMember ? "bg-green-50 text-green-700" : selected.pvgWillingToApply ? "bg-yellow-50 text-yellow-700" : "bg-red-50 text-red-700"}`}>
                                                <Shield className="h-4 w-4 mx-auto mb-1" />
                                                PVG {selected.pvgMember ? "Member" : selected.pvgWillingToApply ? "Willing" : "✗"}
                                            </div>
                                            <div className={`rounded-xl p-3 text-center text-xs font-semibold ${selected.hasDrivingLicense ? "bg-green-50 text-green-700" : "bg-gray-50 text-gray-600"}`}>
                                                <Car className="h-4 w-4 mx-auto mb-1" />
                                                Driving {selected.hasDrivingLicense ? "✓" : "✗"}
                                            </div>
                                            <div className={`rounded-xl p-3 text-center text-xs font-semibold ${selected.fitForRole ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                                                <Heart className="h-4 w-4 mx-auto mb-1" />
                                                Fit for Role {selected.fitForRole ? "✓" : "✗"}
                                            </div>
                                        </div>

                                        {selected.coverLetter && (
                                            <div>
                                                <p className="text-xs text-navy-400 font-medium mb-1">Cover Letter</p>
                                                <p className="text-sm text-navy-700 whitespace-pre-wrap bg-zenith-50 rounded-xl p-4 border border-zenith-100">{selected.coverLetter}</p>
                                            </div>
                                        )}

                                        {selected.cvFilePath && (
                                            <a
                                                href={selected.cvFilePath}
                                                download
                                                className="inline-flex items-center gap-2 rounded-xl bg-zenith-50 border border-zenith-200 px-4 py-3 text-sm font-semibold text-zenith-700 hover:bg-zenith-100 transition-colors"
                                            >
                                                <FileText className="h-4 w-4" />
                                                Download CV: {selected.cvFileName}
                                            </a>
                                        )}

                                        {/* Status & Admin */}
                                        <div className="border-t border-zenith-100 pt-6 space-y-4">
                                            <h3 className="font-display text-lg font-bold text-navy-900">Update Status</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {Object.entries(STATUS_LABELS).map(([key, { label, color }]) => (
                                                    <button
                                                        key={key}
                                                        disabled={updating || selected.status === key}
                                                        onClick={() => updateApplication(selected.id, { status: key })}
                                                        className={`text-xs px-3 py-1.5 rounded-full font-semibold transition-all ${selected.status === key
                                                            ? `${color} ring-2 ring-offset-1 ring-zenith-500`
                                                            : `${color} opacity-60 hover:opacity-100`
                                                            }`}
                                                    >
                                                        {label}
                                                    </button>
                                                ))}
                                            </div>

                                            <div>
                                                <label className="block text-xs text-navy-400 font-medium mb-1">Interview Date & Time</label>
                                                <input
                                                    type="datetime-local"
                                                    defaultValue={selected.interviewDate ? new Date(selected.interviewDate).toISOString().slice(0, 16) : ""}
                                                    onChange={(e) => {
                                                        if (e.target.value) {
                                                            updateApplication(selected.id, { interviewDate: e.target.value, status: "interview_booked" });
                                                        }
                                                    }}
                                                    className="w-full rounded-xl border border-zenith-200 px-4 py-3 text-sm text-navy-900 focus:ring-2 focus:ring-zenith-500 focus:border-zenith-500 outline-none"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-xs text-navy-400 font-medium mb-1">Admin Notes</label>
                                                <textarea
                                                    rows={3}
                                                    defaultValue={selected.adminNotes || ""}
                                                    onBlur={(e) => updateApplication(selected.id, { adminNotes: e.target.value })}
                                                    className="w-full rounded-xl border border-zenith-200 px-4 py-3 text-sm text-navy-900 focus:ring-2 focus:ring-zenith-500 focus:border-zenith-500 outline-none resize-y"
                                                    placeholder="Internal notes about this applicant..."
                                                />
                                            </div>

                                            {/* Convert to Staff */}
                                            {(selected.status === "offered" || selected.status === "shortlisted" || selected.status === "interview_booked") && (
                                                <div className="border-t border-zenith-100 pt-6">
                                                    <button
                                                        disabled={convertingToStaff}
                                                        onClick={async () => {
                                                            setConvertingToStaff(true);
                                                            try {
                                                                const res = await fetch("/api/staff", {
                                                                    method: "POST",
                                                                    headers: { "Content-Type": "application/json" },
                                                                    body: JSON.stringify({ applicationId: selected.id }),
                                                                });
                                                                if (res.ok) {
                                                                    const staff = await res.json();
                                                                    staffRouter.push(`/admin/staff/${staff.id}`);
                                                                } else {
                                                                    const err = await res.json();
                                                                    alert(err.error || "Failed to convert");
                                                                }
                                                            } catch { alert("Failed to convert to staff"); }
                                                            finally { setConvertingToStaff(false); }
                                                        }}
                                                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-green-500 to-green-600 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                                                    >
                                                        {convertingToStaff ? (
                                                            <><Loader2 className="h-4 w-4 animate-spin" /> Converting...</>
                                                        ) : (
                                                            <><UserPlus className="h-4 w-4" /> Convert to Staff Record</>
                                                        )}
                                                    </button>
                                                    <p className="text-xs text-navy-400 mt-2 text-center">Creates a staff record and opens onboarding</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* ── ATS Screening Tab ── */}
                                {detailTab === "ats" && (() => {
                                    const breakdown = parseJSON<Record<string, { score: number; max: number; note: string }>>(selected.atsBreakdown, {});
                                    return (
                                        <div className="space-y-6">
                                            {/* Score Header */}
                                            <div className={`rounded-2xl p-6 ${selected.atsResult === "pass" ? "bg-green-50 border border-green-200" :
                                                selected.atsResult === "review" ? "bg-yellow-50 border border-yellow-200" :
                                                    "bg-red-50 border border-red-200"
                                                }`}>
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-sm font-medium text-navy-500">ATS Screening Result</p>
                                                        <p className="text-4xl font-bold mt-1">{selected.atsScore}/100</p>
                                                    </div>
                                                    <div className={`px-4 py-2 rounded-xl text-lg font-bold ${selected.atsResult === "pass" ? "bg-green-200 text-green-800" :
                                                        selected.atsResult === "review" ? "bg-yellow-200 text-yellow-800" :
                                                            "bg-red-200 text-red-800"
                                                        }`}>
                                                        {selected.atsResult.toUpperCase()}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Score Breakdown */}
                                            <div className="space-y-3">
                                                <h4 className="font-display text-lg font-bold text-navy-900">Score Breakdown</h4>
                                                {Object.entries(breakdown).map(([key, val]) => (
                                                    <div key={key}>
                                                        <ScoreBar score={val.score} max={val.max} label={key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase())} />
                                                        <p className="text-xs text-navy-400 ml-[7.5rem] mt-0.5">{val.note}</p>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Full Screening Notes */}
                                            {selected.screeningNotes && (
                                                <div>
                                                    <h4 className="font-display text-lg font-bold text-navy-900 mb-2">Screening Notes</h4>
                                                    <pre className="text-xs text-navy-700 whitespace-pre-wrap bg-navy-50 rounded-xl p-4 border border-navy-100 font-mono">
                                                        {selected.screeningNotes}
                                                    </pre>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })()}

                                {/* ── Full Details Tab ── */}
                                {detailTab === "details" && (
                                    <div className="space-y-6">
                                        {/* Right to Work */}
                                        <div>
                                            <h4 className="font-display text-base font-bold text-navy-900 mb-3 flex items-center gap-2">
                                                <Shield className="h-4 w-4 text-zenith-500" /> Right to Work & Regulatory
                                            </h4>
                                            <div className="grid sm:grid-cols-2 gap-3 text-sm">
                                                <div><span className="text-navy-400">Right to Work:</span> <span className="font-medium">{selected.rightToWork ? "Yes" : "No"}</span></div>
                                                <div><span className="text-navy-400">Type:</span> <span className="font-medium">{selected.rightToWorkType || "—"}</span></div>
                                                {selected.visaExpiryDate && <div><span className="text-navy-400">Visa Expiry:</span> <span className="font-medium">{selected.visaExpiryDate}</span></div>}
                                                {selected.shareCode && <div><span className="text-navy-400">Share Code:</span> <span className="font-medium">{selected.shareCode}</span></div>}
                                                <div><span className="text-navy-400">PVG Member:</span> <span className="font-medium">{selected.pvgMember ? "Yes" : "No"}</span></div>
                                                {selected.pvgMembershipNumber && <div><span className="text-navy-400">PVG Number:</span> <span className="font-medium">{selected.pvgMembershipNumber}</span></div>}
                                                <div><span className="text-navy-400">PVG Update Service:</span> <span className="font-medium">{selected.pvgUpdateService ? "Yes" : "No"}</span></div>
                                                <div><span className="text-navy-400">SSSC Registered:</span> <span className="font-medium">{selected.ssscRegistered ? "Yes" : "No"}</span></div>
                                                {selected.ssscNumber && <div><span className="text-navy-400">SSSC Number:</span> <span className="font-medium">{selected.ssscNumber}</span></div>}
                                                {selected.nmcRegistered && <div><span className="text-navy-400">NMC Registered:</span> <span className="font-medium">Yes</span></div>}
                                                {selected.nmcPinNumber && <div><span className="text-navy-400">NMC PIN:</span> <span className="font-medium">{selected.nmcPinNumber}</span></div>}
                                            </div>
                                        </div>

                                        {/* Qualifications */}
                                        <div>
                                            <h4 className="font-display text-base font-bold text-navy-900 mb-3 flex items-center gap-2">
                                                <GraduationCap className="h-4 w-4 text-zenith-500" /> Qualifications
                                            </h4>
                                            {(() => {
                                                const quals = parseJSON<Array<{ name: string; year?: string }>>(selected.qualifications, []);
                                                return quals.length > 0 ? (
                                                    <div className="space-y-1">
                                                        {quals.map((q, i) => (
                                                            <div key={i} className="flex items-center gap-2 text-sm">
                                                                <CheckCircle className="h-3.5 w-3.5 text-care-500 shrink-0" />
                                                                <span className="text-navy-800">{q.name}</span>
                                                                {q.year && <span className="text-navy-400 text-xs">({q.year})</span>}
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : <p className="text-sm text-navy-400">No qualifications listed.</p>;
                                            })()}
                                        </div>

                                        {/* Availability */}
                                        <div>
                                            <h4 className="font-display text-base font-bold text-navy-900 mb-3 flex items-center gap-2">
                                                <Clock className="h-4 w-4 text-zenith-500" /> Availability
                                            </h4>
                                            <div className="grid sm:grid-cols-2 gap-3 text-sm">
                                                <div>
                                                    <span className="text-navy-400">Days:</span>{" "}
                                                    <span className="font-medium">{parseJSON<string[]>(selected.availableDays, []).map((d) => d.charAt(0).toUpperCase() + d.slice(1)).join(", ") || "—"}</span>
                                                </div>
                                                <div>
                                                    <span className="text-navy-400">Shifts:</span>{" "}
                                                    <span className="font-medium">{parseJSON<string[]>(selected.availableShifts, []).join(", ") || "—"}</span>
                                                </div>
                                                <div><span className="text-navy-400">Hours:</span> <span className="font-medium">{selected.weeklyHours || "—"}</span></div>
                                                <div><span className="text-navy-400">Earliest Start:</span> <span className="font-medium">{selected.earliestStartDate || "—"}</span></div>
                                            </div>
                                        </div>

                                        {/* Driving & Transport */}
                                        <div>
                                            <h4 className="font-display text-base font-bold text-navy-900 mb-3 flex items-center gap-2">
                                                <Car className="h-4 w-4 text-zenith-500" /> Driving & Health
                                            </h4>
                                            <div className="grid sm:grid-cols-2 gap-3 text-sm">
                                                <div><span className="text-navy-400">Driving License:</span> <span className="font-medium">{selected.hasDrivingLicense ? "Yes" : "No"}</span></div>
                                                <div><span className="text-navy-400">Own Vehicle:</span> <span className="font-medium">{selected.hasOwnVehicle ? "Yes" : "No"}</span></div>
                                                <div><span className="text-navy-400">Fit for Role:</span> <span className="font-medium">{selected.fitForRole ? "Yes" : "Not confirmed"}</span></div>
                                                <div><span className="text-navy-400">Criminal Convictions:</span> <span className="font-medium">{selected.criminalConvictions ? "Declared" : "None"}</span></div>
                                            </div>
                                            {selected.healthConditions && (
                                                <div className="mt-2">
                                                    <span className="text-navy-400 text-sm">Health Notes: </span>
                                                    <span className="text-sm text-navy-700">{selected.healthConditions}</span>
                                                </div>
                                            )}
                                            {selected.convictionDetails && (
                                                <div className="mt-2">
                                                    <span className="text-navy-400 text-sm">Conviction Details: </span>
                                                    <span className="text-sm text-navy-700">{selected.convictionDetails}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* References */}
                                        <div>
                                            <h4 className="font-display text-base font-bold text-navy-900 mb-3">References</h4>
                                            {(() => {
                                                const refs = parseJSON<RefEntry[]>(selected.references, []);
                                                return refs.length > 0 ? (
                                                    <div className="space-y-3">
                                                        {refs.map((ref, i) => (
                                                            <div key={i} className="bg-zenith-50 rounded-xl p-3 border border-zenith-100 text-sm">
                                                                <p className="font-semibold text-navy-900">{ref.name} {ref.isEmployer && <span className="text-xs text-care-600">(Employer Reference)</span>}</p>
                                                                <p className="text-navy-500">{ref.relationship} at {ref.organisation}</p>
                                                                <p className="text-navy-500">{ref.phone} &middot; {ref.email}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : <p className="text-sm text-navy-400">No references provided.</p>;
                                            })()}
                                        </div>

                                        {/* Consents */}
                                        <div>
                                            <h4 className="font-display text-base font-bold text-navy-900 mb-3">Declarations & Consent</h4>
                                            <div className="grid sm:grid-cols-3 gap-2 text-sm">
                                                <div className={`rounded-lg p-2 text-center ${selected.gdprConsent ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                                                    GDPR {selected.gdprConsent ? "✓" : "✗"}
                                                </div>
                                                <div className={`rounded-lg p-2 text-center ${selected.declarationSigned ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                                                    Declaration {selected.declarationSigned ? "✓" : "✗"}
                                                </div>
                                                <div className={`rounded-lg p-2 text-center ${selected.dataRetentionConsent ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                                                    Data Retention {selected.dataRetentionConsent ? "✓" : "✗"}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* ── Employment History Tab ── */}
                                {detailTab === "history" && (
                                    <div className="space-y-6">
                                        <div>
                                            <h4 className="font-display text-lg font-bold text-navy-900 mb-3 flex items-center gap-2">
                                                <Briefcase className="h-5 w-5 text-zenith-500" /> Experience Summary
                                            </h4>
                                            <p className="text-sm text-navy-700 mb-2">
                                                <strong>{selected.yearsExperience} years</strong> of care experience
                                            </p>
                                            {selected.experienceDetails && (
                                                <p className="text-sm text-navy-600 whitespace-pre-wrap bg-zenith-50 rounded-xl p-4 border border-zenith-100">
                                                    {selected.experienceDetails}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <h4 className="font-display text-lg font-bold text-navy-900 mb-3">Employment History</h4>
                                            {(() => {
                                                const history = parseJSON<EmpEntry[]>(selected.employmentHistory, []);
                                                return history.length > 0 ? (
                                                    <div className="space-y-4">
                                                        {history.map((emp, i) => (
                                                            <div key={i} className="bg-zenith-50 rounded-xl p-4 border border-zenith-100">
                                                                <div className="flex justify-between items-start mb-2">
                                                                    <div>
                                                                        <p className="font-semibold text-navy-900">{emp.role}</p>
                                                                        <p className="text-sm text-navy-600">{emp.employer}</p>
                                                                    </div>
                                                                    <p className="text-xs text-navy-400">{emp.startDate} — {emp.endDate || "Present"}</p>
                                                                </div>
                                                                {emp.duties && <p className="text-sm text-navy-600 mt-1">{emp.duties}</p>}
                                                                {emp.reasonForLeaving && (
                                                                    <p className="text-xs text-navy-400 mt-2">Reason for leaving: {emp.reasonForLeaving}</p>
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : <p className="text-sm text-navy-400">No employment history provided.</p>;
                                            })()}
                                        </div>
                                    </div>
                                )}

                                {detailTab === "references" && (
                                    <div className="space-y-6">
                                        <div className="flex items-center justify-between">
                                            <h4 className="font-display text-lg font-bold text-navy-900 flex items-center gap-2">
                                                <Mail className="h-5 w-5 text-zenith-500" /> Reference Requests
                                            </h4>
                                            <button
                                                onClick={() => sendReferenceRequests(selected)}
                                                disabled={sendingRefs}
                                                className="flex items-center gap-2 bg-zenith-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-zenith-700 transition disabled:opacity-50"
                                            >
                                                <Send className="h-4 w-4" />
                                                {sendingRefs ? "Sending…" : "Request All References"}
                                            </button>
                                        </div>

                                        {refsLoading ? (
                                            <div className="flex justify-center py-12">
                                                <RotateCw className="h-6 w-6 text-zenith-400 animate-spin" />
                                            </div>
                                        ) : references.length === 0 ? (
                                            <div className="text-center py-12 text-navy-400">
                                                <Mail className="h-10 w-10 mx-auto mb-3 opacity-40" />
                                                <p className="text-sm">No reference requests sent yet.</p>
                                                <p className="text-xs mt-1">Click &quot;Request All References&quot; to send emails to the applicant&apos;s referees.</p>
                                            </div>
                                        ) : viewingRef ? (
                                            /* Completed reference detail view */
                                            <div className="space-y-5">
                                                <button
                                                    onClick={() => setViewingRef(null)}
                                                    className="text-sm text-zenith-600 hover:text-zenith-700 font-semibold flex items-center gap-1"
                                                >
                                                    ← Back to list
                                                </button>
                                                <div className="bg-zenith-50 rounded-xl p-5 border border-zenith-100">
                                                    <h5 className="font-display font-bold text-navy-900 mb-1">{viewingRef.refereeName}</h5>
                                                    <p className="text-sm text-navy-600">{viewingRef.refereeOrg} — {viewingRef.refereeRelation}</p>
                                                    {viewingRef.isEmployer && (
                                                        <span className="inline-block mt-1 text-xs bg-zenith-100 text-zenith-700 px-2 py-0.5 rounded-full font-semibold">Employer Reference</span>
                                                    )}
                                                </div>

                                                {viewingRef.status === "completed" ? (
                                                    <>
                                                        {/* Employment Details */}
                                                        <div className="bg-white rounded-xl border border-navy-100 p-5 space-y-3">
                                                            <h5 className="font-semibold text-navy-900">Employment Details</h5>
                                                            <div className="grid grid-cols-2 gap-3 text-sm">
                                                                <div><span className="text-navy-400">Job Title:</span> <span className="text-navy-800">{viewingRef.jobTitle || "—"}</span></div>
                                                                <div><span className="text-navy-400">Start Date:</span> <span className="text-navy-800">{viewingRef.employmentStartDate || "—"}</span></div>
                                                                <div><span className="text-navy-400">End Date:</span> <span className="text-navy-800">{viewingRef.employmentEndDate || "—"}</span></div>
                                                                <div><span className="text-navy-400">Reason for Leaving:</span> <span className="text-navy-800">{viewingRef.reasonForLeaving || "—"}</span></div>
                                                            </div>
                                                            {viewingRef.dutiesDescription && (
                                                                <div className="text-sm"><span className="text-navy-400">Duties:</span> <p className="text-navy-700 mt-1 whitespace-pre-wrap">{viewingRef.dutiesDescription}</p></div>
                                                            )}
                                                        </div>

                                                        {/* Performance Ratings */}
                                                        <div className="bg-white rounded-xl border border-navy-100 p-5 space-y-3">
                                                            <h5 className="font-semibold text-navy-900">Performance Ratings</h5>
                                                            <div className="grid grid-cols-2 gap-3">
                                                                {([
                                                                    ["Attendance", viewingRef.attendanceRating],
                                                                    ["Punctuality", viewingRef.punctualityRating],
                                                                    ["Competence", viewingRef.competenceRating],
                                                                    ["Conduct", viewingRef.conductRating],
                                                                    ["Teamwork", viewingRef.teamworkRating],
                                                                    ["Reliability", viewingRef.reliabilityRating],
                                                                ] as [string, string | null][]).map(([label, val]) => (
                                                                    <div key={label} className="flex items-center justify-between text-sm bg-navy-50 rounded-lg px-3 py-2">
                                                                        <span className="text-navy-600">{label}</span>
                                                                        {val ? (
                                                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${RATING_COLORS[val] || "bg-gray-100 text-gray-600"}`}>
                                                                                {RATING_LABELS[val] || val}
                                                                            </span>
                                                                        ) : <span className="text-navy-300">—</span>}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>

                                                        {/* Safeguarding & Conduct */}
                                                        <div className="bg-white rounded-xl border border-navy-100 p-5 space-y-3">
                                                            <h5 className="font-semibold text-navy-900">Safeguarding & Conduct</h5>
                                                            <div className="space-y-2 text-sm">
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-navy-600">Would re-employ?</span>
                                                                    <span className={viewingRef.wouldReemploy ? "text-green-700 font-semibold" : "text-red-700 font-semibold"}>
                                                                        {viewingRef.wouldReemploy ? "Yes" : "No"}
                                                                    </span>
                                                                </div>
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-navy-600">Safeguarding Concerns</span>
                                                                    <span className={viewingRef.safeguardingConcerns ? "text-red-700 font-bold" : "text-green-700 font-semibold"}>
                                                                        {viewingRef.safeguardingConcerns ? "⚠ YES" : "None"}
                                                                    </span>
                                                                </div>
                                                                {viewingRef.safeguardingDetails && (
                                                                    <p className="bg-red-50 text-red-800 text-sm rounded-lg p-3 border border-red-200">{viewingRef.safeguardingDetails}</p>
                                                                )}
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-navy-600">Disciplinary Actions</span>
                                                                    <span className={viewingRef.disciplinaryActions ? "text-red-700 font-bold" : "text-green-700 font-semibold"}>
                                                                        {viewingRef.disciplinaryActions ? "⚠ YES" : "None"}
                                                                    </span>
                                                                </div>
                                                                {viewingRef.disciplinaryDetails && (
                                                                    <p className="bg-red-50 text-red-800 text-sm rounded-lg p-3 border border-red-200">{viewingRef.disciplinaryDetails}</p>
                                                                )}
                                                                <div className="flex items-center justify-between">
                                                                    <span className="text-navy-600">Suitable for Vulnerable Adults</span>
                                                                    <span className={viewingRef.suitableForVulnerableAdults === "yes" ? "text-green-700 font-semibold" : viewingRef.suitableForVulnerableAdults === "no" ? "text-red-700 font-bold" : "text-yellow-700 font-semibold"}>
                                                                        {viewingRef.suitableForVulnerableAdults === "yes" ? "Yes" : viewingRef.suitableForVulnerableAdults === "no" ? "No" : viewingRef.suitableForVulnerableAdults === "with_reservations" ? "With Reservations" : "—"}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Overall */}
                                                        <div className="bg-white rounded-xl border border-navy-100 p-5 space-y-3">
                                                            <h5 className="font-semibold text-navy-900">Overall Recommendation</h5>
                                                            <p className="text-sm">
                                                                <span className={`font-semibold px-2 py-1 rounded-full text-xs ${viewingRef.overallRecommendation === "strongly_recommend" ? "bg-green-100 text-green-700" :
                                                                    viewingRef.overallRecommendation === "recommend" ? "bg-blue-100 text-blue-700" :
                                                                        viewingRef.overallRecommendation === "recommend_with_reservations" ? "bg-yellow-100 text-yellow-700" :
                                                                            "bg-red-100 text-red-700"
                                                                    }`}>
                                                                    {viewingRef.overallRecommendation?.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()) || "—"}
                                                                </span>
                                                            </p>
                                                            {viewingRef.additionalComments && (
                                                                <div className="text-sm mt-2">
                                                                    <span className="text-navy-400">Additional Comments:</span>
                                                                    <p className="text-navy-700 mt-1 whitespace-pre-wrap bg-navy-50 rounded-lg p-3">{viewingRef.additionalComments}</p>
                                                                </div>
                                                            )}
                                                            {viewingRef.refereeSignature && (
                                                                <p className="text-sm text-navy-500 mt-2">Signed: <strong className="text-navy-800">{viewingRef.refereeSignature}</strong> on {viewingRef.refereeConfirmDate ? new Date(viewingRef.refereeConfirmDate).toLocaleDateString("en-GB") : "—"}</p>
                                                            )}
                                                        </div>
                                                    </>
                                                ) : (
                                                    <p className="text-sm text-navy-400 py-6 text-center">Reference not yet completed.</p>
                                                )}
                                            </div>
                                        ) : (
                                            /* Reference request list */
                                            <div className="space-y-3">
                                                {references.map((ref) => (
                                                    <div key={ref.id} className="bg-white rounded-xl border border-navy-100 p-4 flex items-center justify-between">
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center gap-2 mb-1">
                                                                <p className="font-semibold text-navy-900 text-sm truncate">{ref.refereeName}</p>
                                                                {ref.isEmployer && (
                                                                    <span className="text-[10px] bg-zenith-100 text-zenith-700 px-1.5 py-0.5 rounded-full font-semibold shrink-0">Employer</span>
                                                                )}
                                                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${REF_STATUS[ref.status as keyof typeof REF_STATUS]?.color || "bg-gray-100 text-gray-600"}`}>
                                                                    {REF_STATUS[ref.status as keyof typeof REF_STATUS]?.label || ref.status}
                                                                </span>
                                                            </div>
                                                            <p className="text-xs text-navy-500 truncate">{ref.refereeOrg} — {ref.refereeEmail}</p>
                                                            {ref.sentAt && (
                                                                <p className="text-[10px] text-navy-400 mt-1">
                                                                    Sent: {new Date(ref.sentAt).toLocaleDateString("en-GB")}
                                                                    {ref.reminderCount > 0 && ` · ${ref.reminderCount} reminder${ref.reminderCount > 1 ? "s" : ""}`}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-2 ml-3">
                                                            {ref.status === "completed" ? (
                                                                <button
                                                                    onClick={() => setViewingRef(ref)}
                                                                    className="flex items-center gap-1 text-xs font-semibold text-zenith-600 hover:text-zenith-700 bg-zenith-50 px-3 py-1.5 rounded-lg"
                                                                >
                                                                    <ExternalLink className="h-3.5 w-3.5" /> View
                                                                </button>
                                                            ) : ref.status !== "expired" ? (
                                                                <button
                                                                    onClick={() => resendReference(ref.id, selected.id)}
                                                                    className="flex items-center gap-1 text-xs font-semibold text-navy-500 hover:text-navy-700 bg-navy-50 px-3 py-1.5 rounded-lg"
                                                                >
                                                                    <RotateCw className="h-3.5 w-3.5" /> Resend
                                                                </button>
                                                            ) : null}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

type RefEntry = { name: string; relationship: string; organisation: string; phone: string; email: string; isEmployer: boolean };
type EmpEntry = { employer: string; role: string; startDate: string; endDate: string; duties: string; reasonForLeaving: string };
