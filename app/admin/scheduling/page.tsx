"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
    ArrowLeft, Calendar, ChevronLeft, ChevronRight, Loader2,
    Plus, Filter, ChevronDown, Clock, Users, CheckCircle,
    AlertTriangle, XCircle, MapPin,
} from "lucide-react";
import { motion } from "framer-motion";

interface VisitClient {
    firstName: string;
    lastName: string;
    careType: string;
    address: string;
    postcode: string;
}

interface Visit {
    id: string;
    clientId: string;
    client: VisitClient;
    staffId: string | null;
    staffName: string | null;
    date: string;
    startTime: string;
    endTime: string;
    duration: number;
    visitType: string;
    status: string;
    notes: string | null;
}

interface StaffOption {
    id: string;
    firstName: string;
    lastName: string;
}

interface ClientOption {
    id: string;
    firstName: string;
    lastName: string;
}

const VISIT_STATUS_STYLES: Record<string, { bg: string; border: string; text: string; dot: string }> = {
    scheduled: { bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-800", dot: "bg-blue-500" },
    confirmed: { bg: "bg-green-50", border: "border-green-200", text: "text-green-800", dot: "bg-green-500" },
    in_progress: { bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-800", dot: "bg-amber-500" },
    completed: { bg: "bg-gray-50", border: "border-gray-200", text: "text-gray-600", dot: "bg-gray-400" },
    missed: { bg: "bg-red-50", border: "border-red-200", text: "text-red-800", dot: "bg-red-500" },
    cancelled: { bg: "bg-pink-50", border: "border-pink-200", text: "text-pink-700", dot: "bg-pink-400" },
};

const VISIT_TYPE_LABELS: Record<string, string> = {
    personal_care: "Personal Care",
    medication: "Medication",
    companionship: "Companionship",
    domestic: "Domestic",
    complex_care: "Complex Care",
    respite: "Respite",
};

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const SHORT_DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function formatDate(d: Date): string {
    return d.toISOString().split("T")[0];
}

function getFirstDayOfMonth(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), 1);
}

function getDaysInMonth(date: Date): number {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

function getMonthString(date: Date): string {
    return date.toISOString().split("T")[0].slice(0, 7); // YYYY-MM
}

function getCalendarDays(date: Date): { date: Date; isCurrentMonth: boolean }[] {
    const firstDay = getFirstDayOfMonth(date);
    const daysInMonth = getDaysInMonth(date);
    const startingDayOfWeek = firstDay.getDay();

    const days: { date: Date; isCurrentMonth: boolean }[] = [];

    // Add previous month's days
    const prevMonth = new Date(date.getFullYear(), date.getMonth(), 0);
    const daysInPrevMonth = getDaysInMonth(prevMonth);
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
        const d = new Date(prevMonth.getFullYear(), prevMonth.getMonth(), daysInPrevMonth - i);
        days.push({ date: d, isCurrentMonth: false });
    }

    // Add current month's days
    for (let i = 1; i <= daysInMonth; i++) {
        days.push({ date: new Date(date.getFullYear(), date.getMonth(), i), isCurrentMonth: true });
    }

    // Add next month's days to fill the grid
    let nextDayNum = 1;
    while (days.length < 42) { // 6 weeks * 7 days
        days.push({ date: new Date(date.getFullYear(), date.getMonth() + 1, nextDayNum), isCurrentMonth: false });
        nextDayNum++;
    }

    return days;
}

export default function SchedulingPage() {
    const [visits, setVisits] = useState<Visit[]>([]);
    const [loading, setLoading] = useState(true);
    const [monthDate, setMonthDate] = useState(() => new Date());
    const [staffFilter, setStaffFilter] = useState("all");
    const [clientFilter, setClientFilter] = useState("all");
    const [staffOptions, setStaffOptions] = useState<StaffOption[]>([]);
    const [clientOptions, setClientOptions] = useState<ClientOption[]>([]);

    // Load staff and clients for filters
    useEffect(() => {
        fetch("/api/staff").then((r) => r.json()).then((d) => setStaffOptions(Array.isArray(d) ? d : [])).catch(() => { });
        fetch("/api/clients").then((r) => r.json()).then((d) => setClientOptions(Array.isArray(d) ? d : [])).catch(() => { });
    }, []);

    useEffect(() => {
        fetchVisits();
    }, [monthDate, staffFilter, clientFilter]);

    async function fetchVisits() {
        setLoading(true);
        try {
            const firstDay = getFirstDayOfMonth(monthDate);
            const lastDay = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);
            const params = new URLSearchParams({
                dateGreaterOrEqual: formatDate(firstDay),
                dateLessOrEqual: formatDate(lastDay)
            });
            if (staffFilter !== "all") params.set("staffId", staffFilter);
            if (clientFilter !== "all") params.set("clientId", clientFilter);
            const res = await fetch(`/api/scheduling?${params}`);
            const data = await res.json();
            setVisits(Array.isArray(data) ? data : []);
        } catch { /* ignore */ }
        finally { setLoading(false); }
    }

    function prevMonth() {
        setMonthDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    }
    function nextMonth() {
        setMonthDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    }
    function goToday() {
        setMonthDate(new Date());
    }

    // Group visits by date
    const visitsByDate = useMemo(() => {
        const days: Record<string, Visit[]> = {};
        visits.forEach((v) => {
            if (!days[v.date]) {
                days[v.date] = [];
            }
            days[v.date].push(v);
        });
        return days;
    }, [visits]);

    // Get calendar grid
    const calendarDays = useMemo(() => getCalendarDays(monthDate), [monthDate]);

    // Stats
    const stats = useMemo(() => {
        const total = visits.length;
        const completed = visits.filter((v) => v.status === "completed").length;
        const pending = visits.filter((v) => ["scheduled", "confirmed"].includes(v.status)).length;
        const unassigned = visits.filter((v) => !v.staffId).length;
        return { total, completed, pending, unassigned };
    }, [visits]);

    return (
        <>
            <section className="page-header relative overflow-hidden">
                <div className="absolute inset-0 gradient-mesh pointer-events-none" />
                <div className="absolute -top-20 right-0 w-[600px] h-[600px] bg-zenith-500/10 rounded-full blur-3xl animate-pulse-soft pointer-events-none" />
                <div className="absolute bottom-0 left-10 w-[400px] h-[400px] bg-care-500/8 rounded-full blur-3xl pointer-events-none" />
                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-sm text-zenith-300 backdrop-blur-sm mb-4">
                                <Calendar className="h-4 w-4" />
                                Scheduling
                            </div>
                            <h1 className="font-display text-4xl sm:text-5xl font-bold">
                                Care{" "}
                                <span className="bg-gradient-to-r from-zenith-300 via-care-400 to-gold-300 bg-clip-text text-transparent">
                                    Rota
                                </span>
                            </h1>
                            <p className="mt-4 text-lg text-navy-200">
                                Monthly scheduling, visit tracking, and rota management.
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <Link
                                href="/admin"
                                className="inline-flex items-center gap-2 rounded-xl border-2 border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 hover:border-white/40 transition-all"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                Dashboard
                            </Link>
                            <Link
                                href="/admin/scheduling/new"
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-care-500 to-care-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-care-600 hover:to-care-700 transition-all shadow-lg"
                            >
                                <Plus className="h-4 w-4" />
                                Quick Add Visit
                            </Link>
                        </div>
                    </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
                    <svg viewBox="0 0 1440 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
                        <path d="M0 40L1440 40L1440 20C1440 20 1200 0 720 0C240 0 0 20 0 20L0 40Z" fill="white" />
                    </svg>
                </div>
            </section>

            <section className="bg-white py-12 sm:py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Summary Stats */}
                    <div className="grid sm:grid-cols-4 gap-4 mb-8">
                        {[
                            { label: "Total Visits", value: stats.total, icon: Calendar, gradient: "from-zenith-500 to-zenith-600" },
                            { label: "Completed", value: stats.completed, icon: CheckCircle, gradient: "from-green-500 to-green-600" },
                            { label: "Pending", value: stats.pending, icon: Clock, gradient: "from-blue-500 to-blue-600" },
                            { label: "Unassigned", value: stats.unassigned, icon: AlertTriangle, gradient: "from-amber-500 to-amber-600" },
                        ].map((stat, i) => (
                            <motion.div
                                key={stat.label}
                                initial={{ opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: i * 0.08 }}
                                className="rounded-2xl border border-zenith-100 p-5 hover:shadow-xl transition-all duration-300"
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${stat.gradient} text-white flex items-center justify-center`}>
                                        <stat.icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-navy-900">{stat.value}</p>
                                        <p className="text-sm text-navy-500">{stat.label}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Month Navigation + Filters */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                        <div className="flex items-center gap-3">
                            <button onClick={prevMonth} className="rounded-xl border border-zenith-200 p-2.5 hover:bg-zenith-50 transition-all">
                                <ChevronLeft className="h-5 w-5 text-navy-600" />
                            </button>
                            <div className="text-center min-w-[200px]">
                                <p className="text-lg font-bold text-navy-900">
                                    {monthDate.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
                                </p>
                            </div>
                            <button onClick={nextMonth} className="rounded-xl border border-zenith-200 p-2.5 hover:bg-zenith-50 transition-all">
                                <ChevronRight className="h-5 w-5 text-navy-600" />
                            </button>
                            <button onClick={goToday} className="rounded-xl border border-zenith-200 px-4 py-2.5 text-sm font-semibold text-navy-700 hover:bg-zenith-50 transition-all">
                                Today
                            </button>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <select
                                    value={staffFilter}
                                    onChange={(e) => setStaffFilter(e.target.value)}
                                    className="appearance-none pl-4 pr-10 py-2.5 rounded-xl border border-zenith-200 focus:border-zenith-500 focus:ring-2 focus:ring-zenith-200 transition-all text-sm bg-white"
                                >
                                    <option value="all">All Carers</option>
                                    {staffOptions.map((s) => (
                                        <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400 pointer-events-none" />
                            </div>
                            <div className="relative">
                                <select
                                    value={clientFilter}
                                    onChange={(e) => setClientFilter(e.target.value)}
                                    className="appearance-none pl-4 pr-10 py-2.5 rounded-xl border border-zenith-200 focus:border-zenith-500 focus:ring-2 focus:ring-zenith-200 transition-all text-sm bg-white"
                                >
                                    <option value="all">All Clients</option>
                                    {clientOptions.map((c) => (
                                        <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400 pointer-events-none" />
                            </div>
                        </div>
                    </div>

                    {/* Monthly Calendar */}
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-3">
                            <Loader2 className="h-8 w-8 animate-spin text-zenith-500" />
                            <p className="text-navy-400 text-sm">Loading schedule...</p>
                        </div>
                    ) : (
                        <>
                            {/* Day Headers */}
                            <div className="grid grid-cols-7 gap-2 mb-2">
                                {SHORT_DAY_NAMES.map((day) => (
                                    <div key={day} className="text-center py-2">
                                        <p className="text-xs font-bold uppercase text-navy-500">{day}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Calendar Grid */}
                            <motion.div
                                initial={{ opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.32 }}
                                className="grid grid-cols-7 gap-2"
                            >
                                {calendarDays.map(({ date: dayDate, isCurrentMonth }, idx) => {
                                    const dateStr = formatDate(dayDate);
                                    const isToday = dateStr === formatDate(new Date());
                                    const dayVisits = visitsByDate[dateStr] || [];

                                    return (
                                        <div
                                            key={idx}
                                            className={`rounded-lg border min-h-[140px] p-2 flex flex-col transition-all ${isCurrentMonth
                                                ? isToday
                                                    ? "bg-zenith-50 border-zenith-400 ring-2 ring-zenith-200"
                                                    : "bg-white border-zenith-100 hover:border-zenith-300 hover:shadow-md"
                                                : "bg-gray-50 border-gray-100 opacity-50"
                                                }`}
                                        >
                                            {/* Date */}
                                            <div className="flex items-center justify-between mb-1">
                                                <p className={`text-sm font-bold ${isToday ? "text-zenith-700 bg-zenith-200/50 px-2 py-0.5 rounded" : isCurrentMonth ? "text-navy-900" : "text-navy-400"}`}>
                                                    {dayDate.getDate()}
                                                </p>
                                                {dayVisits.length > 0 && (
                                                    <span className="text-xs font-semibold text-white bg-zenith-500 rounded-full px-1.5 py-0.5">
                                                        {dayVisits.length}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Visits */}
                                            <div className="flex-1 space-y-1 overflow-y-auto">
                                                {dayVisits.length === 0 ? (
                                                    <p className="text-[10px] text-navy-300 text-center py-3">—</p>
                                                ) : (
                                                    dayVisits.slice(0, 3).map((visit) => {
                                                        const vs = VISIT_STATUS_STYLES[visit.status] || VISIT_STATUS_STYLES.scheduled;
                                                        return (
                                                            <Link
                                                                key={visit.id}
                                                                href={`/admin/clients/${visit.clientId}`}
                                                                title={`${visit.client.firstName} ${visit.client.lastName} - ${visit.startTime}-${visit.endTime}`}
                                                                className={`block rounded px-1.5 py-0.5 text-[10px] font-semibold truncate ${vs.bg} ${vs.text} hover:shadow-md transition-all`}
                                                            >
                                                                {visit.startTime} {visit.client.firstName}
                                                            </Link>
                                                        );
                                                    })
                                                )}
                                                {dayVisits.length > 3 && (
                                                    <p className="text-[10px] text-navy-500 px-1.5 font-medium">
                                                        +{dayVisits.length - 3} more
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </motion.div>
                        </>
                    )}

                    {/* Status Legend */}
                    <div className="mt-6 flex flex-wrap items-center gap-4">
                        {Object.entries(VISIT_STATUS_STYLES).map(([status, style]) => (
                            <div key={status} className="flex items-center gap-2">
                                <div className={`h-3 w-3 rounded-full ${style.dot}`} />
                                <span className="text-xs text-navy-500 capitalize">{status.replace("_", " ")}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
