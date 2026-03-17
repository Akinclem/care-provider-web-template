"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Shield, AlertTriangle, CheckCircle, Clock, FileCheck, Users,
  Calendar, BookOpen, GraduationCap, ArrowLeft, Loader2, Search,
  ChevronDown, Plus, XCircle, Eye, RefreshCw,
} from "lucide-react";
import { motion } from "framer-motion";

/* ────────────────── Types ────────────────── */

interface Alert {
  staffId: string;
  staffName: string;
  type: string;
  item: string;
  expiryDate: string;
  daysRemaining: number;
  severity: "warning" | "critical";
}

interface ComplianceStats {
  activeStaff: number;
  expiringItems: number;
  overdueItems: number;
  trainingCompletionRate: number;
  upcomingSupervisions: number;
  alerts: Alert[];
}

interface StaffMember {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
  status: string;
  pvgMember: boolean;
  pvgMembershipNumber: string | null;
  pvgVerified: boolean;
  pvgVerifiedDate: string | null;
  ssscRegistered: boolean;
  ssscNumber: string | null;
  ssscVerified: boolean;
  ssscExpiryDate: string | null;
}

interface TrainingRecord {
  id: string;
  staffId: string;
  staffName: string;
  courseName: string;
  category: string;
  provider: string | null;
  certificateRef: string | null;
  completedDate: string | null;
  expiryDate: string | null;
  status: string;
  notes: string | null;
}

interface SupervisionRecord {
  id: string;
  staffId: string;
  staffName: string;
  supervisorName: string;
  scheduledDate: string;
  completedDate: string | null;
  status: string;
  type: string;
  notes: string | null;
  actionPoints: string | null;
  nextDueDate: string | null;
}

interface StaffDocument {
  id: string;
  staffId: string;
  category: string;
  type: string;
  name: string;
  expiryDate: string | null;
  verified: boolean;
  staff: { firstName: string; lastName: string };
}

/* ────────────────── Helpers ────────────────── */

const TABS = [
  { key: "overview", label: "Overview", icon: Eye },
  { key: "alerts", label: "Alerts", icon: AlertTriangle },
  { key: "pvg", label: "PVG", icon: Shield },
  { key: "sssc", label: "SSSC", icon: FileCheck },
  { key: "training", label: "Training", icon: GraduationCap },
  { key: "supervision", label: "Supervision", icon: Calendar },
  { key: "documents", label: "Documents", icon: BookOpen },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const ROLE_LABELS: Record<string, string> = {
  "care-assistant": "Care Assistant",
  "senior-care-assistant": "Senior Care Assistant",
  "team-leader": "Team Leader",
  "care-coordinator": "Care Coordinator",
  "registered-nurse": "Registered Nurse",
  "support-worker": "Support Worker",
  "admin-support": "Admin Support",
};

function roleLabel(r: string) {
  return ROLE_LABELS[r] || r;
}

function formatDate(d: string | null | undefined) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function daysUntil(d: string) {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(d);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    completed: "bg-green-100 text-green-700",
    due_soon: "bg-amber-100 text-amber-700",
    expired: "bg-red-100 text-red-700",
    pending: "bg-blue-100 text-blue-700",
    scheduled: "bg-blue-100 text-blue-700",
    missed: "bg-red-100 text-red-700",
    rescheduled: "bg-amber-100 text-amber-700",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${map[status] || "bg-gray-100 text-gray-700"}`}>
      {status.replace(/_/g, " ")}
    </span>
  );
}

function SeverityBadge({ severity }: { severity: "warning" | "critical" }) {
  return severity === "critical" ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-100 text-red-700 px-2.5 py-0.5 text-xs font-semibold">
      <XCircle className="h-3 w-3" /> Critical
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-700 px-2.5 py-0.5 text-xs font-semibold">
      <AlertTriangle className="h-3 w-3" /> Warning
    </span>
  );
}

/* ────────────────── Main Component ────────────────── */

export default function ComplianceDashboard() {
  const [tab, setTab] = useState<TabKey>("overview");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<ComplianceStats | null>(null);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [training, setTraining] = useState<TrainingRecord[]>([]);
  const [supervisions, setSupervisions] = useState<SupervisionRecord[]>([]);
  const [documents, setDocuments] = useState<StaffDocument[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    setLoading(true);
    try {
      const [statsRes, staffRes, trainingRes, supervisionRes, docsRes] = await Promise.all([
        fetch("/api/compliance/stats").then((r) => r.json()),
        fetch("/api/staff").then((r) => r.json()),
        fetch("/api/compliance/training").then((r) => r.json()),
        fetch("/api/compliance/supervision").then((r) => r.json()),
        fetch("/api/staff/documents?withExpiry=true").then((r) => r.json()).catch(() => []),
      ]);
      setStats(statsRes);
      setStaff(Array.isArray(staffRes) ? staffRes : []);
      setTraining(Array.isArray(trainingRes) ? trainingRes : []);
      setSupervisions(Array.isArray(supervisionRes) ? supervisionRes : []);
      setDocuments(Array.isArray(docsRes) ? docsRes : []);
    } catch (err) {
      console.error("Failed to load compliance data:", err);
    } finally {
      setLoading(false);
    }
  }

  /* ── Filtered training ── */
  const filteredTraining = useMemo(() => {
    let list = training;
    if (categoryFilter !== "all") list = list.filter((t) => t.category === categoryFilter);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          t.staffName.toLowerCase().includes(q) ||
          t.courseName.toLowerCase().includes(q)
      );
    }
    return list;
  }, [training, categoryFilter, search]);

  /* ── Grouped training by category ── */
  const trainingByCategory = useMemo(() => {
    const groups: Record<string, TrainingRecord[]> = {
      mandatory: [],
      specialist: [],
      cpd: [],
      induction: [],
    };
    for (const t of filteredTraining) {
      if (groups[t.category]) groups[t.category].push(t);
      else groups[t.category] = [t];
    }
    return groups;
  }, [filteredTraining]);

  /* ── Document expiry groups ── */
  const documentGroups = useMemo(() => {
    const groups = { within7: [] as StaffDocument[], within30: [] as StaffDocument[], within60: [] as StaffDocument[], within90: [] as StaffDocument[] };
    for (const doc of documents) {
      if (!doc.expiryDate) continue;
      const days = daysUntil(doc.expiryDate);
      if (days <= 7) groups.within7.push(doc);
      else if (days <= 30) groups.within30.push(doc);
      else if (days <= 60) groups.within60.push(doc);
      else if (days <= 90) groups.within90.push(doc);
    }
    return groups;
  }, [documents]);

  /* ── Supervision helpers ── */
  const upcomingSupervisions = useMemo(
    () => supervisions.filter((s) => s.status === "scheduled").sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate)),
    [supervisions]
  );
  const pastSupervisions = useMemo(
    () => supervisions.filter((s) => s.status !== "scheduled").sort((a, b) => b.scheduledDate.localeCompare(a.scheduledDate)),
    [supervisions]
  );

  /* ────────────── Loading State ────────────── */
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-navy-950 via-navy-900 to-zenith-900">
        <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-peak-500 to-sunset-500 flex items-center justify-center shadow-lg">
          <Shield className="h-7 w-7 text-white" />
        </div>
        <Loader2 className="h-7 w-7 animate-spin text-zenith-400" />
        <p className="text-navy-300 text-sm">Loading compliance data...</p>
      </div>
    );
  }

  const s = stats || {
    activeStaff: 0,
    expiringItems: 0,
    overdueItems: 0,
    trainingCompletionRate: 0,
    upcomingSupervisions: 0,
    alerts: [],
  };

  /* ────────────── Render ────────────── */
  return (
    <>
      {/* ═══════ Page Header ═══════ */}
      <section className="page-header relative overflow-hidden">
        <div className="absolute inset-0 gradient-mesh pointer-events-none" />
        <div className="absolute -top-20 right-0 w-[600px] h-[600px] bg-peak-500/10 rounded-full blur-3xl animate-pulse-soft pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-[400px] h-[400px] bg-sunset-500/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-sm text-zenith-300 backdrop-blur-sm mb-4">
                <Shield className="h-4 w-4" />
                Compliance Centre
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-bold">
                Compliance{" "}
                <span className="bg-gradient-to-r from-zenith-300 via-care-400 to-gold-300 bg-clip-text text-transparent">
                  Dashboard
                </span>
              </h1>
              <p className="mt-4 text-lg text-navy-200">
                Training, PVG, SSSC registration & supervision tracking.
              </p>
            </div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 hover:border-white/40 transition-all"
            >
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Link>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
          <svg viewBox="0 0 1440 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 40L1440 40L1440 20C1440 20 1200 0 720 0C240 0 0 20 0 20L0 40Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* ═══════ Content ═══════ */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* ── Tab Pills ── */}
          <div className="flex flex-wrap gap-2 mb-10">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                  tab === t.key
                    ? "bg-gradient-to-r from-peak-500 to-sunset-500 text-white shadow-md"
                    : "bg-zenith-50 text-navy-600 hover:bg-zenith-100"
                }`}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
                {t.key === "alerts" && s.alerts.length > 0 && (
                  <span className="ml-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                    {s.alerts.length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* ═══════════════════════════ OVERVIEW TAB ═══════════════════════════ */}
          {tab === "overview" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
              {/* Stat cards */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-10">
                {[
                  { label: "Active Staff", value: s.activeStaff, icon: Users, gradient: "from-zenith-500 to-zenith-600", color: "" },
                  { label: "Expiring (30 days)", value: s.expiringItems, icon: Clock, gradient: "from-amber-400 to-amber-500", color: s.expiringItems > 0 ? "text-amber-600" : "" },
                  { label: "Overdue Items", value: s.overdueItems, icon: AlertTriangle, gradient: "from-red-500 to-red-600", color: s.overdueItems > 0 ? "text-red-600" : "" },
                  { label: "Training Rate", value: `${s.trainingCompletionRate}%`, icon: GraduationCap, gradient: "from-care-500 to-care-600", color: "" },
                  { label: "Upcoming Supervisions", value: s.upcomingSupervisions, icon: Calendar, gradient: "from-peak-500 to-sunset-500", color: "" },
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: i * 0.08 }}
                    className="rounded-2xl border border-zenith-100 p-6 hover:shadow-xl hover:-translate-y-1.5 hover:border-zenith-200 transition-all duration-300"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${stat.gradient} text-white flex items-center justify-center shadow-md`}>
                        <stat.icon className="h-5 w-5" />
                      </div>
                    </div>
                    <p className={`text-3xl font-bold text-navy-900 ${stat.color}`}>{stat.value}</p>
                    <p className="text-sm text-navy-500 mt-1">{stat.label}</p>
                  </motion.div>
                ))}
              </div>

              {/* Quick alert summary */}
              {s.alerts.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="rounded-2xl border border-red-200 bg-red-50/50 p-6 mb-10"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-red-500 to-red-600 text-white flex items-center justify-center">
                      <AlertTriangle className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-navy-900">Attention Required</h3>
                      <p className="text-sm text-navy-500">{s.alerts.length} item{s.alerts.length !== 1 ? "s" : ""} need attention</p>
                    </div>
                    <button
                      onClick={() => setTab("alerts")}
                      className="ml-auto text-sm font-semibold text-red-600 hover:text-red-700"
                    >
                      View All →
                    </button>
                  </div>
                  <div className="space-y-2">
                    {s.alerts.slice(0, 5).map((a, i) => (
                      <div key={i} className="flex items-center gap-3 text-sm">
                        <SeverityBadge severity={a.severity} />
                        <span className="font-medium text-navy-800">{a.staffName}</span>
                        <span className="text-navy-500">— {a.item}</span>
                        <span className={`ml-auto font-semibold ${a.daysRemaining <= 0 ? "text-red-600" : "text-amber-600"}`}>
                          {a.daysRemaining <= 0 ? `${Math.abs(a.daysRemaining)}d overdue` : `${a.daysRemaining}d remaining`}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Quick links to sub-sections */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { tab: "pvg" as TabKey, label: "PVG Tracking", sub: "Disclosure & barring status", icon: Shield, gradient: "from-zenith-500 to-zenith-600" },
                  { tab: "sssc" as TabKey, label: "SSSC Registration", sub: "Registration & expiry tracking", icon: FileCheck, gradient: "from-care-500 to-care-600" },
                  { tab: "training" as TabKey, label: "Training Records", sub: "Mandatory & CPD training", icon: GraduationCap, gradient: "from-peak-500 to-sunset-500" },
                  { tab: "supervision" as TabKey, label: "Supervisions", sub: "Schedule & record supervisions", icon: Calendar, gradient: "from-gold-400 to-sunset-500" },
                ].map((link, i) => (
                  <motion.button
                    key={link.tab}
                    onClick={() => setTab(link.tab)}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.08 }}
                    className="flex items-center gap-4 rounded-2xl border border-zenith-100 p-6 hover:shadow-xl hover:-translate-y-1 hover:border-zenith-300 transition-all duration-300 text-left group"
                  >
                    <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${link.gradient} text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
                      <link.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-navy-900">{link.label}</h3>
                      <p className="text-sm text-navy-500">{link.sub}</p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* ═══════════════════════════ ALERTS TAB ═══════════════════════════ */}
          {tab === "alerts" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-red-500 to-red-600 text-white flex items-center justify-center">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <h2 className="font-display text-2xl font-bold text-navy-900">Compliance Alerts</h2>
              </div>

              {s.alerts.length === 0 ? (
                <div className="rounded-2xl border border-green-200 bg-green-50 p-8 text-center">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
                  <p className="font-semibold text-green-700">All Clear</p>
                  <p className="text-sm text-green-600 mt-1">No compliance items require attention at this time.</p>
                </div>
              ) : (
                <div className="rounded-2xl border border-zenith-100 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-zenith-50 border-b border-zenith-100">
                      <tr>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Severity</th>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Staff</th>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Type</th>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Item</th>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Expiry Date</th>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zenith-50">
                      {s.alerts.map((a, i) => (
                        <tr key={i} className={`hover:bg-zenith-50/50 ${a.severity === "critical" ? "bg-red-50/30" : ""}`}>
                          <td className="px-4 py-3"><SeverityBadge severity={a.severity} /></td>
                          <td className="px-4 py-3 font-medium text-navy-800">{a.staffName}</td>
                          <td className="px-4 py-3 text-navy-600 capitalize">{a.type.replace(/_/g, " ")}</td>
                          <td className="px-4 py-3 text-navy-600">{a.item}</td>
                          <td className="px-4 py-3 text-navy-600">{formatDate(a.expiryDate)}</td>
                          <td className="px-4 py-3">
                            <span className={`font-semibold ${a.daysRemaining <= 0 ? "text-red-600" : "text-amber-600"}`}>
                              {a.daysRemaining <= 0 ? `${Math.abs(a.daysRemaining)}d overdue` : `${a.daysRemaining}d remaining`}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}

          {/* ═══════════════════════════ PVG TAB ═══════════════════════════ */}
          {tab === "pvg" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-zenith-500 to-zenith-600 text-white flex items-center justify-center">
                  <Shield className="h-5 w-5" />
                </div>
                <h2 className="font-display text-2xl font-bold text-navy-900">PVG &amp; Disclosure Tracking</h2>
              </div>

              <div className="rounded-2xl border border-zenith-100 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-zenith-50 border-b border-zenith-100">
                    <tr>
                      <th className="text-left px-4 py-3 font-semibold text-navy-700">Staff Member</th>
                      <th className="text-left px-4 py-3 font-semibold text-navy-700">Role</th>
                      <th className="text-left px-4 py-3 font-semibold text-navy-700">PVG Member</th>
                      <th className="text-left px-4 py-3 font-semibold text-navy-700">Membership No.</th>
                      <th className="text-left px-4 py-3 font-semibold text-navy-700">Verified</th>
                      <th className="text-left px-4 py-3 font-semibold text-navy-700">Verified Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zenith-50">
                    {staff.filter((s) => s.status === "active" || s.status === "onboarding").map((member) => (
                      <tr
                        key={member.id}
                        className={`hover:bg-zenith-50/50 ${
                          !member.pvgMember ? "bg-red-50/40" : !member.pvgVerified ? "bg-amber-50/40" : ""
                        }`}
                      >
                        <td className="px-4 py-3 font-medium text-navy-800">
                          {member.firstName} {member.lastName}
                        </td>
                        <td className="px-4 py-3 text-navy-600">{roleLabel(member.role)}</td>
                        <td className="px-4 py-3">
                          {member.pvgMember ? (
                            <span className="inline-flex items-center gap-1 text-green-600"><CheckCircle className="h-4 w-4" /> Yes</span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-red-600"><XCircle className="h-4 w-4" /> No</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-navy-600 font-mono text-xs">{member.pvgMembershipNumber || "—"}</td>
                        <td className="px-4 py-3">
                          {member.pvgVerified ? (
                            <span className="inline-flex items-center gap-1 text-green-600"><CheckCircle className="h-4 w-4" /> Verified</span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-amber-600"><Clock className="h-4 w-4" /> Unverified</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-navy-600">{formatDate(member.pvgVerifiedDate)}</td>
                      </tr>
                    ))}
                    {staff.filter((s) => s.status === "active" || s.status === "onboarding").length === 0 && (
                      <tr><td colSpan={6} className="px-4 py-8 text-center text-navy-400">No staff records found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* ═══════════════════════════ SSSC TAB ═══════════════════════════ */}
          {tab === "sssc" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-care-500 to-care-600 text-white flex items-center justify-center">
                  <FileCheck className="h-5 w-5" />
                </div>
                <h2 className="font-display text-2xl font-bold text-navy-900">SSSC Registration Tracking</h2>
              </div>

              <div className="rounded-2xl border border-zenith-100 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-zenith-50 border-b border-zenith-100">
                    <tr>
                      <th className="text-left px-4 py-3 font-semibold text-navy-700">Staff Member</th>
                      <th className="text-left px-4 py-3 font-semibold text-navy-700">Role</th>
                      <th className="text-left px-4 py-3 font-semibold text-navy-700">Registered</th>
                      <th className="text-left px-4 py-3 font-semibold text-navy-700">SSSC Number</th>
                      <th className="text-left px-4 py-3 font-semibold text-navy-700">Verified</th>
                      <th className="text-left px-4 py-3 font-semibold text-navy-700">Expiry Date</th>
                      <th className="text-left px-4 py-3 font-semibold text-navy-700">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zenith-50">
                    {staff.filter((s) => s.status === "active" || s.status === "onboarding").map((member) => {
                      const days = member.ssscExpiryDate ? daysUntil(member.ssscExpiryDate) : null;
                      const expiring = days !== null && days <= 30 && days > 0;
                      const expired = days !== null && days <= 0;
                      return (
                        <tr
                          key={member.id}
                          className={`hover:bg-zenith-50/50 ${
                            !member.ssscRegistered ? "bg-red-50/40" : expired ? "bg-red-50/40" : expiring ? "bg-amber-50/40" : ""
                          }`}
                        >
                          <td className="px-4 py-3 font-medium text-navy-800">{member.firstName} {member.lastName}</td>
                          <td className="px-4 py-3 text-navy-600">{roleLabel(member.role)}</td>
                          <td className="px-4 py-3">
                            {member.ssscRegistered ? (
                              <span className="inline-flex items-center gap-1 text-green-600"><CheckCircle className="h-4 w-4" /> Yes</span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-red-600"><XCircle className="h-4 w-4" /> No</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-navy-600 font-mono text-xs">{member.ssscNumber || "—"}</td>
                          <td className="px-4 py-3">
                            {member.ssscVerified ? (
                              <span className="inline-flex items-center gap-1 text-green-600"><CheckCircle className="h-4 w-4" /> Verified</span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-amber-600"><Clock className="h-4 w-4" /> Unverified</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-navy-600">{formatDate(member.ssscExpiryDate)}</td>
                          <td className="px-4 py-3">
                            {expired ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 text-red-700 px-2.5 py-0.5 text-xs font-semibold">Expired</span>
                            ) : expiring ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-700 px-2.5 py-0.5 text-xs font-semibold">Expiring Soon</span>
                            ) : member.ssscRegistered ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-green-100 text-green-700 px-2.5 py-0.5 text-xs font-semibold">Active</span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-100 text-red-700 px-2.5 py-0.5 text-xs font-semibold">Unregistered</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {staff.filter((s) => s.status === "active" || s.status === "onboarding").length === 0 && (
                      <tr><td colSpan={7} className="px-4 py-8 text-center text-navy-400">No staff records found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {/* ═══════════════════════════ TRAINING TAB ═══════════════════════════ */}
          {tab === "training" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-peak-500 to-sunset-500 text-white flex items-center justify-center">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-navy-900">Training Records</h2>
                </div>
                <Link
                  href="/admin/compliance/training"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-peak-500 to-sunset-500 text-white px-4 py-2.5 text-sm font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all"
                >
                  <Plus className="h-4 w-4" />
                  Add Training Record
                </Link>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-3 mb-6">
                <div className="relative flex-1 min-w-[200px] max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400" />
                  <input
                    type="text"
                    placeholder="Search staff or course..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-xl border border-zenith-200 py-2.5 pl-10 pr-4 text-sm text-navy-800 placeholder:text-navy-400 focus:outline-none focus:ring-2 focus:ring-peak-500/30 focus:border-peak-500"
                  />
                </div>
                <div className="relative">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="appearance-none rounded-xl border border-zenith-200 py-2.5 pl-4 pr-10 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-peak-500/30 focus:border-peak-500 bg-white"
                  >
                    <option value="all">All Categories</option>
                    <option value="mandatory">Mandatory</option>
                    <option value="specialist">Specialist</option>
                    <option value="cpd">CPD</option>
                    <option value="induction">Induction</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400 pointer-events-none" />
                </div>
              </div>

              {/* Grouped tables */}
              {Object.entries(trainingByCategory).map(([cat, records]) => {
                if (records.length === 0) return null;
                const catLabel = cat.charAt(0).toUpperCase() + cat.slice(1);
                return (
                  <div key={cat} className="mb-8">
                    <h3 className="font-display text-lg font-bold text-navy-800 mb-3 capitalize flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${
                        cat === "mandatory" ? "bg-red-400" : cat === "specialist" ? "bg-purple-400" : cat === "cpd" ? "bg-blue-400" : "bg-green-400"
                      }`} />
                      {catLabel} Training
                      <span className="text-sm font-normal text-navy-400 ml-2">({records.length} record{records.length !== 1 ? "s" : ""})</span>
                    </h3>
                    <div className="rounded-2xl border border-zenith-100 overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-zenith-50 border-b border-zenith-100">
                          <tr>
                            <th className="text-left px-4 py-3 font-semibold text-navy-700">Staff</th>
                            <th className="text-left px-4 py-3 font-semibold text-navy-700">Course</th>
                            <th className="text-left px-4 py-3 font-semibold text-navy-700">Provider</th>
                            <th className="text-left px-4 py-3 font-semibold text-navy-700">Completed</th>
                            <th className="text-left px-4 py-3 font-semibold text-navy-700">Expiry</th>
                            <th className="text-left px-4 py-3 font-semibold text-navy-700">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zenith-50">
                          {records.map((r) => (
                            <tr key={r.id} className="hover:bg-zenith-50/50">
                              <td className="px-4 py-3 font-medium text-navy-800">{r.staffName}</td>
                              <td className="px-4 py-3 text-navy-600">{r.courseName}</td>
                              <td className="px-4 py-3 text-navy-600">{r.provider || "—"}</td>
                              <td className="px-4 py-3 text-navy-600">{formatDate(r.completedDate)}</td>
                              <td className="px-4 py-3 text-navy-600">{formatDate(r.expiryDate)}</td>
                              <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}

              {filteredTraining.length === 0 && (
                <div className="rounded-2xl border border-zenith-100 p-8 text-center text-navy-400">
                  <GraduationCap className="h-12 w-12 mx-auto mb-3 text-navy-300" />
                  <p>No training records found.</p>
                </div>
              )}
            </motion.div>
          )}

          {/* ═══════════════════════════ SUPERVISION TAB ═══════════════════════════ */}
          {tab === "supervision" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-gold-400 to-sunset-500 text-white flex items-center justify-center">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-navy-900">Supervision Schedule</h2>
                </div>
                <Link
                  href="/admin/compliance/supervision"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-sunset-500 text-white px-4 py-2.5 text-sm font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all"
                >
                  <Plus className="h-4 w-4" />
                  Schedule Supervision
                </Link>
              </div>

              {/* Upcoming */}
              <h3 className="font-display text-lg font-bold text-navy-800 mb-3 flex items-center gap-2">
                <Clock className="h-5 w-5 text-blue-500" />
                Upcoming Supervisions
                <span className="text-sm font-normal text-navy-400 ml-2">({upcomingSupervisions.length})</span>
              </h3>
              {upcomingSupervisions.length > 0 ? (
                <div className="rounded-2xl border border-zenith-100 overflow-hidden mb-8">
                  <table className="w-full text-sm">
                    <thead className="bg-zenith-50 border-b border-zenith-100">
                      <tr>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Staff</th>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Supervisor</th>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Scheduled</th>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Type</th>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Days Until</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zenith-50">
                      {upcomingSupervisions.map((sv) => {
                        const days = daysUntil(sv.scheduledDate);
                        return (
                          <tr key={sv.id} className="hover:bg-zenith-50/50">
                            <td className="px-4 py-3 font-medium text-navy-800">{sv.staffName}</td>
                            <td className="px-4 py-3 text-navy-600">{sv.supervisorName}</td>
                            <td className="px-4 py-3 text-navy-600">{formatDate(sv.scheduledDate)}</td>
                            <td className="px-4 py-3 capitalize text-navy-600">{sv.type.replace(/_/g, " ")}</td>
                            <td className="px-4 py-3">
                              <span className={`font-semibold ${days <= 3 ? "text-amber-600" : "text-navy-600"}`}>
                                {days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days} days`}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="rounded-2xl border border-zenith-100 p-6 text-center text-navy-400 mb-8">
                  No upcoming supervisions scheduled.
                </div>
              )}

              {/* Past */}
              <h3 className="font-display text-lg font-bold text-navy-800 mb-3 flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                Past Supervisions
                <span className="text-sm font-normal text-navy-400 ml-2">({pastSupervisions.length})</span>
              </h3>
              {pastSupervisions.length > 0 ? (
                <div className="rounded-2xl border border-zenith-100 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-zenith-50 border-b border-zenith-100">
                      <tr>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Staff</th>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Supervisor</th>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Scheduled</th>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Completed</th>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Type</th>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Status</th>
                        <th className="text-left px-4 py-3 font-semibold text-navy-700">Next Due</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zenith-50">
                      {pastSupervisions.map((sv) => (
                        <tr key={sv.id} className="hover:bg-zenith-50/50">
                          <td className="px-4 py-3 font-medium text-navy-800">{sv.staffName}</td>
                          <td className="px-4 py-3 text-navy-600">{sv.supervisorName}</td>
                          <td className="px-4 py-3 text-navy-600">{formatDate(sv.scheduledDate)}</td>
                          <td className="px-4 py-3 text-navy-600">{formatDate(sv.completedDate)}</td>
                          <td className="px-4 py-3 capitalize text-navy-600">{sv.type.replace(/_/g, " ")}</td>
                          <td className="px-4 py-3"><StatusBadge status={sv.status} /></td>
                          <td className="px-4 py-3 text-navy-600">{formatDate(sv.nextDueDate)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="rounded-2xl border border-zenith-100 p-6 text-center text-navy-400">
                  No past supervision records.
                </div>
              )}
            </motion.div>
          )}

          {/* ═══════════════════════════ DOCUMENTS TAB ═══════════════════════════ */}
          {tab === "documents" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-zenith-500 to-care-500 text-white flex items-center justify-center">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h2 className="font-display text-2xl font-bold text-navy-900">Document Expiry Tracker</h2>
              </div>

              {[
                { label: "Expiring within 7 days", docs: documentGroups.within7, color: "border-red-200 bg-red-50/30", badge: "bg-red-100 text-red-700" },
                { label: "Expiring within 30 days", docs: documentGroups.within30, color: "border-amber-200 bg-amber-50/30", badge: "bg-amber-100 text-amber-700" },
                { label: "Expiring within 60 days", docs: documentGroups.within60, color: "border-yellow-200 bg-yellow-50/30", badge: "bg-yellow-100 text-yellow-700" },
                { label: "Expiring within 90 days", docs: documentGroups.within90, color: "border-zenith-200 bg-zenith-50/30", badge: "bg-zenith-100 text-zenith-700" },
              ].map((group) => (
                <div key={group.label} className="mb-6">
                  <h3 className="font-display text-lg font-bold text-navy-800 mb-3 flex items-center gap-2">
                    {group.label}
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${group.badge}`}>{group.docs.length}</span>
                  </h3>
                  {group.docs.length > 0 ? (
                    <div className={`rounded-2xl border ${group.color} overflow-hidden`}>
                      <table className="w-full text-sm">
                        <thead className="bg-white/50 border-b border-zenith-100">
                          <tr>
                            <th className="text-left px-4 py-3 font-semibold text-navy-700">Staff</th>
                            <th className="text-left px-4 py-3 font-semibold text-navy-700">Document</th>
                            <th className="text-left px-4 py-3 font-semibold text-navy-700">Type</th>
                            <th className="text-left px-4 py-3 font-semibold text-navy-700">Expiry Date</th>
                            <th className="text-left px-4 py-3 font-semibold text-navy-700">Days Remaining</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zenith-50">
                          {group.docs.map((doc) => {
                            const days = doc.expiryDate ? daysUntil(doc.expiryDate) : 0;
                            return (
                              <tr key={doc.id} className="hover:bg-white/50">
                                <td className="px-4 py-3 font-medium text-navy-800">
                                  {doc.staff?.firstName} {doc.staff?.lastName}
                                </td>
                                <td className="px-4 py-3 text-navy-600">{doc.name}</td>
                                <td className="px-4 py-3 text-navy-600 capitalize">{doc.type.replace(/_/g, " ")}</td>
                                <td className="px-4 py-3 text-navy-600">{formatDate(doc.expiryDate)}</td>
                                <td className="px-4 py-3">
                                  <span className={`font-semibold ${days <= 7 ? "text-red-600" : days <= 30 ? "text-amber-600" : "text-navy-600"}`}>
                                    {days <= 0 ? "Expired" : `${days} days`}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-zenith-100 p-4 text-center text-navy-400 text-sm">
                      No documents in this period.
                    </div>
                  )}
                </div>
              ))}

              {documents.length === 0 && (
                <div className="rounded-2xl border border-green-200 bg-green-50 p-8 text-center">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
                  <p className="font-semibold text-green-700">No Expiring Documents</p>
                  <p className="text-sm text-green-600 mt-1">No documents with expiry dates are approaching renewal.</p>
                </div>
              )}
            </motion.div>
          )}

        </div>
      </section>
    </>
  );
}
