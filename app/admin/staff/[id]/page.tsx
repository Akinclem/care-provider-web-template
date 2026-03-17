"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
    ArrowLeft, Loader2, Save, Shield, FileText, Upload,
    ClipboardList, User, Briefcase, CheckCircle, XCircle,
    Trash2, Download, Eye, Calendar, AlertTriangle,
    ChevronDown, X, ExternalLink, Phone, Mail, MapPin,
} from "lucide-react";
import {
    ONBOARDING_ITEMS, DOCUMENT_CATEGORIES, DOCUMENT_TYPES,
    STAFF_STATUSES, CONTRACT_TYPES,
} from "@/lib/staff";
import { motion, AnimatePresence } from "framer-motion";

interface StaffDoc {
    id: string;
    category: string;
    type: string;
    name: string;
    fileName: string;
    filePath: string;
    fileSize: number;
    mimeType: string;
    expiryDate: string | null;
    verified: boolean;
    verifiedBy: string | null;
    verifiedAt: string | null;
    notes: string | null;
    createdAt: string;
}

interface StaffRecord {
    id: string;
    applicationId: string;
    staffNumber: string;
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
    emergencyContact: string | null;
    niNumber: string | null;
    role: string;
    contractType: string;
    weeklyHours: number | null;
    startDate: string | null;
    probationEndDate: string | null;
    status: string;
    rightToWork: boolean;
    rightToWorkType: string | null;
    rightToWorkVerified: boolean;
    rightToWorkExpiry: string | null;
    pvgMember: boolean;
    pvgMembershipNumber: string | null;
    pvgVerified: boolean;
    pvgDate: string | null;
    ssscRegistered: boolean;
    ssscNumber: string | null;
    ssscVerified: boolean;
    ssscExpiry: string | null;
    nmcRegistered: boolean;
    nmcPinNumber: string | null;
    hasDrivingLicense: boolean;
    hasOwnVehicle: boolean;
    onboardingChecklist: string;
    atsScore: number | null;
    atsResult: string | null;
    adminNotes: string | null;
    documents: StaffDoc[];
    createdAt: string;
    updatedAt: string;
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

type Tab = "overview" | "documents" | "onboarding" | "compliance";

export default function StaffDetailPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [staff, setStaff] = useState<StaffRecord | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [tab, setTab] = useState<Tab>("overview");
    const [uploadModal, setUploadModal] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

    // Upload form state
    const [uploadCategory, setUploadCategory] = useState("onboarding");
    const [uploadType, setUploadType] = useState("other");
    const [uploadName, setUploadName] = useState("");
    const [uploadExpiry, setUploadExpiry] = useState("");
    const [uploadNotes, setUploadNotes] = useState("");
    const [uploadFile, setUploadFile] = useState<File | null>(null);

    const fetchStaff = useCallback(async () => {
        try {
            const res = await fetch(`/api/staff/${id}`);
            if (!res.ok) throw new Error();
            const data = await res.json();
            setStaff(data);
        } catch { router.push("/admin/staff"); }
        finally { setLoading(false); }
    }, [id, router]);

    useEffect(() => { fetchStaff(); }, [fetchStaff]);

    async function saveField(updates: Record<string, unknown>) {
        if (!staff) return;
        setSaving(true);
        try {
            const res = await fetch(`/api/staff/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(updates),
            });
            if (res.ok) {
                const updated = await res.json();
                setStaff(updated);
            }
        } catch { /* ignore */ }
        finally { setSaving(false); }
    }

    async function toggleChecklist(key: string) {
        if (!staff) return;
        const checklist = parseJSON<Record<string, boolean>>(staff.onboardingChecklist, {});
        checklist[key] = !checklist[key];
        await saveField({ onboardingChecklist: JSON.stringify(checklist) });
    }

    async function handleUpload() {
        if (!staff || !uploadFile) return;
        setUploading(true);
        const formData = new FormData();
        formData.append("file", uploadFile);
        formData.append("category", uploadCategory);
        formData.append("type", uploadType);
        formData.append("name", uploadName || uploadFile.name);
        if (uploadExpiry) formData.append("expiryDate", uploadExpiry);
        if (uploadNotes) formData.append("notes", uploadNotes);

        try {
            const res = await fetch(`/api/staff/${id}/documents`, {
                method: "POST",
                body: formData,
            });
            if (res.ok) {
                setUploadModal(false);
                resetUploadForm();
                fetchStaff();
            }
        } catch { /* ignore */ }
        finally { setUploading(false); }
    }

    async function verifyDocument(docId: string) {
        try {
            await fetch(`/api/staff/${id}/documents/${docId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ verified: true, verifiedBy: "Admin" }),
            });
            fetchStaff();
        } catch { /* ignore */ }
    }

    async function deleteDocument(docId: string) {
        try {
            await fetch(`/api/staff/${id}/documents/${docId}`, { method: "DELETE" });
            setDeleteConfirm(null);
            fetchStaff();
        } catch { /* ignore */ }
    }

    function resetUploadForm() {
        setUploadCategory("onboarding");
        setUploadType("other");
        setUploadName("");
        setUploadExpiry("");
        setUploadNotes("");
        setUploadFile(null);
    }

    function parseJSON<T>(str: string | null, fallback: T): T {
        if (!str) return fallback;
        try { return JSON.parse(str); } catch { return fallback; }
    }

    if (loading || !staff) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-navy-950 via-navy-900 to-zenith-900">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-zenith-500 to-zenith-600 flex items-center justify-center shadow-lg">
                    <User className="h-7 w-7 text-white" />
                </div>
                <Loader2 className="h-7 w-7 animate-spin text-zenith-400" />
                <p className="text-navy-300 text-sm">Loading staff record…</p>
            </div>
        );
    }

    const fullName = `${staff.title} ${staff.firstName} ${staff.lastName}`;
    const checklist = parseJSON<Record<string, boolean>>(staff.onboardingChecklist, {});
    const completedItems = Object.values(checklist).filter(Boolean).length;
    const totalItems = ONBOARDING_ITEMS.length;
    const onboardingPct = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
    const statusInfo = STAFF_STATUSES[staff.status] || { label: staff.status, color: "bg-gray-100 text-gray-600" };
    const compliant = staff.pvgVerified && staff.ssscVerified && staff.rightToWorkVerified;

    const typesForCategory = Object.entries(DOCUMENT_TYPES).filter(([, v]) => v.category === uploadCategory);

    return (
        <>
            {/* Header */}
            <section className="page-header relative overflow-hidden">
                {/* Atmospheric depth */}
                <div className="gradient-mesh absolute inset-0 opacity-30" />
                <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-zenith-500/10 blur-3xl" />
                <div className="absolute -bottom-16 -left-16 h-72 w-72 rounded-full bg-care-500/8 blur-3xl" />

                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/admin/staff"
                        className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white mb-6 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" /> Back to Staff Directory
                    </Link>

                    {/* Section badge */}
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 mb-4 text-sm font-medium text-zenith-300 border border-white/15 backdrop-blur-sm">
                        <User className="h-3.5 w-3.5" />
                        Staff Record
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <div className="h-16 w-16 rounded-full bg-white/10 border-2 border-white/30 text-white flex items-center justify-center font-bold text-2xl">
                            {staff.firstName[0]}{staff.lastName[0]}
                        </div>
                        <div className="flex-1">
                            <h1 className="font-display text-3xl sm:text-4xl font-bold">
                                {staff.title}{" "}
                                <span className="bg-gradient-to-r from-zenith-300 via-care-400 to-gold-300 bg-clip-text text-transparent">
                                    {staff.firstName} {staff.lastName}
                                </span>
                            </h1>
                            <p className="mt-1 text-navy-200">
                                {staff.staffNumber} · {ROLE_LABELS[staff.role] || staff.role} · {CONTRACT_TYPES[staff.contractType] || staff.contractType}
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className={`text-xs px-3 py-1.5 rounded-full font-semibold ${statusInfo.color}`}>
                                {statusInfo.label}
                            </span>
                            {compliant ? (
                                <span className="text-xs px-3 py-1.5 rounded-full font-semibold bg-green-100 text-green-700 flex items-center gap-1">
                                    <Shield className="h-3.5 w-3.5" /> Compliant
                                </span>
                            ) : (
                                <span className="text-xs px-3 py-1.5 rounded-full font-semibold bg-red-100 text-red-700 flex items-center gap-1">
                                    <AlertTriangle className="h-3.5 w-3.5" /> Compliance Gaps
                                </span>
                            )}
                            <a
                                href={`/api/staff/${id}/export`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/20 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20 transition-all"
                            >
                                <Download className="h-4 w-4" /> Evidence Pack
                            </a>
                        </div>
                    </div>

                </div>

                {/* SVG wave transition */}
                <div className="absolute bottom-0 left-0 right-0 overflow-hidden leading-none">
                    <svg viewBox="0 0 1440 60" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto" preserveAspectRatio="none">
                        <path d="M0 40L1440 40L1440 20C1200 60 960 60 720 40C480 20 240 0 0 20Z" fill="white" />
                    </svg>
                </div>
            </section>

            {/* Tabs bar */}
            <div className="bg-white border-b border-zenith-200 sticky top-0 z-10 shadow-sm">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex gap-1 overflow-x-auto">
                        {[
                            { key: "overview" as Tab, label: "Overview", icon: User },
                            { key: "documents" as Tab, label: `Documents (${staff.documents?.length ?? 0})`, icon: FileText },
                            { key: "onboarding" as Tab, label: `Onboarding (${onboardingPct}%)`, icon: ClipboardList },
                            { key: "compliance" as Tab, label: "Compliance", icon: Shield },
                        ].map((t) => (
                            <button
                                key={t.key}
                                onClick={() => setTab(t.key)}
                                className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${tab === t.key
                                    ? "border-zenith-500 text-zenith-700"
                                    : "border-transparent text-navy-500 hover:text-navy-900 hover:border-zenith-200"
                                    }`}
                            >
                                <t.icon className="h-4 w-4" />
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content */}
            <section className="bg-white py-8 sm:py-12">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* ── Overview Tab ── */}
                    {tab === "overview" && (
                        <div className="grid lg:grid-cols-2 gap-8">
                            {/* Personal Details */}
                            <div className="rounded-2xl border border-zenith-100 p-6">
                                <h3 className="font-display text-lg font-bold text-navy-900 mb-4 flex items-center gap-2">
                                    <User className="h-5 w-5 text-zenith-500" /> Personal Details
                                </h3>
                                <div className="space-y-3 text-sm">
                                    <div className="flex items-center gap-3 text-navy-600">
                                        <Mail className="h-4 w-4 text-navy-400 shrink-0" />
                                        <span>{staff.email}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-navy-600">
                                        <Phone className="h-4 w-4 text-navy-400 shrink-0" />
                                        <span>{staff.phone}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-navy-600">
                                        <MapPin className="h-4 w-4 text-navy-400 shrink-0" />
                                        <span>{staff.address}, {staff.city}, {staff.postcode}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-navy-600">
                                        <Calendar className="h-4 w-4 text-navy-400 shrink-0" />
                                        <span>DOB: {staff.dateOfBirth} · Nationality: {staff.nationality}</span>
                                    </div>

                                    <div className="border-t border-zenith-100 pt-3 space-y-2">
                                        <label className="block text-xs text-navy-400 font-medium">Emergency Contact</label>
                                        <input
                                            type="text"
                                            defaultValue={staff.emergencyContact || ""}
                                            onBlur={(e) => saveField({ emergencyContact: e.target.value })}
                                            className="input-focus-ring w-full rounded-xl px-4 py-2.5 text-sm text-navy-900"
                                            placeholder="Name, relationship, phone number"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-xs text-navy-400 font-medium">NI Number</label>
                                        <input
                                            type="text"
                                            defaultValue={staff.niNumber || ""}
                                            onBlur={(e) => saveField({ niNumber: e.target.value })}
                                            className="input-focus-ring w-full rounded-xl px-4 py-2.5 text-sm text-navy-900"
                                            placeholder="AB 12 34 56 C"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Employment Details */}
                            <div className="rounded-2xl border border-zenith-100 p-6">
                                <h3 className="font-display text-lg font-bold text-navy-900 mb-4 flex items-center gap-2">
                                    <Briefcase className="h-5 w-5 text-zenith-500" /> Employment
                                </h3>
                                <div className="space-y-4 text-sm">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs text-navy-400 font-medium mb-1">Status</label>
                                            <select
                                                value={staff.status}
                                                onChange={(e) => saveField({ status: e.target.value })}
                                                className="input-focus-ring w-full rounded-xl px-4 py-2.5 text-sm text-navy-900 bg-white"
                                            >
                                                {Object.entries(STAFF_STATUSES).map(([key, { label }]) => (
                                                    <option key={key} value={key}>{label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs text-navy-400 font-medium mb-1">Contract Type</label>
                                            <select
                                                value={staff.contractType}
                                                onChange={(e) => saveField({ contractType: e.target.value })}
                                                className="input-focus-ring w-full rounded-xl px-4 py-2.5 text-sm text-navy-900 bg-white"
                                            >
                                                {Object.entries(CONTRACT_TYPES).map(([key, label]) => (
                                                    <option key={key} value={key}>{label}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs text-navy-400 font-medium mb-1">Start Date</label>
                                            <input
                                                type="date"
                                                defaultValue={staff.startDate || ""}
                                                onBlur={(e) => saveField({ startDate: e.target.value || null })}
                                                className="input-focus-ring w-full rounded-xl px-4 py-2.5 text-sm text-navy-900"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs text-navy-400 font-medium mb-1">Probation End</label>
                                            <input
                                                type="date"
                                                defaultValue={staff.probationEndDate || ""}
                                                onBlur={(e) => saveField({ probationEndDate: e.target.value || null })}
                                                className="input-focus-ring w-full rounded-xl px-4 py-2.5 text-sm text-navy-900"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs text-navy-400 font-medium mb-1">Weekly Hours</label>
                                        <input
                                            type="number"
                                            defaultValue={staff.weeklyHours || ""}
                                            onBlur={(e) => saveField({ weeklyHours: e.target.value ? Number(e.target.value) : null })}
                                            className="input-focus-ring w-full rounded-xl px-4 py-2.5 text-sm text-navy-900"
                                            placeholder="e.g. 37.5"
                                        />
                                    </div>

                                    {staff.atsScore !== null && (
                                        <div className="border-t border-zenith-100 pt-3">
                                            <p className="text-xs text-navy-400 font-medium">ATS Screening Score</p>
                                            <p className="text-lg font-bold text-navy-900 mt-1">{staff.atsScore}/100 <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${staff.atsResult === "pass" ? "bg-green-100 text-green-700" : staff.atsResult === "fail" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"}`}>{staff.atsResult?.toUpperCase()}</span></p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Admin Notes - Full Width */}
                            <div className="lg:col-span-2 rounded-2xl border border-zenith-100 p-6">
                                <h3 className="font-display text-lg font-bold text-navy-900 mb-4">Admin Notes</h3>
                                <textarea
                                    rows={4}
                                    defaultValue={staff.adminNotes || ""}
                                    onBlur={(e) => saveField({ adminNotes: e.target.value })}
                                    className="input-focus-ring w-full rounded-xl px-4 py-3 text-sm text-navy-900 resize-y"
                                    placeholder="Internal notes about this staff member..."
                                />
                                {saving && <p className="text-xs text-zenith-500 mt-2 flex items-center gap-1"><Save className="h-3 w-3" /> Saving...</p>}
                            </div>
                        </div>
                    )}

                    {/* ── Documents Tab ── */}
                    {tab === "documents" && (
                        <div>
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="font-display text-lg font-bold text-navy-900">
                                    Uploaded Documents ({(staff.documents ?? []).length})
                                </h3>
                                <button
                                    onClick={() => setUploadModal(true)}
                                    className="btn-shimmer inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-zenith-500 to-zenith-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
                                >
                                    <Upload className="h-4 w-4" /> Upload Document
                                </button>
                            </div>

                            {(staff.documents ?? []).length === 0 ? (
                                <div className="text-center py-16 rounded-2xl border border-dashed border-zenith-200">
                                    <FileText className="h-12 w-12 text-navy-200 mx-auto mb-3" />
                                    <p className="text-navy-500">No documents uploaded yet.</p>
                                    <button
                                        onClick={() => setUploadModal(true)}
                                        className="mt-4 text-sm font-semibold text-zenith-600 hover:text-zenith-700"
                                    >
                                        Upload the first document
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {DOCUMENT_CATEGORIES.map(({ value: cat, label: catLabel }) => {
                                        const docs = (staff.documents ?? []).filter((d) => d.category === cat);
                                        if (docs.length === 0) return null;
                                        return (
                                            <div key={cat} className="rounded-2xl border border-zenith-100 overflow-hidden">
                                                <div className="bg-zenith-50 px-5 py-3 border-b border-zenith-100">
                                                    <h4 className="font-semibold text-navy-900 text-sm">{catLabel} ({docs.length})</h4>
                                                </div>
                                                <div className="divide-y divide-zenith-50">
                                                    {docs.map((doc) => (
                                                        <div key={doc.id} className="flex items-center gap-4 px-5 py-3 hover:bg-zenith-50/50 transition-colors">
                                                            <FileText className="h-5 w-5 text-zenith-500 shrink-0" />
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-sm font-semibold text-navy-900 truncate">{doc.name}</p>
                                                                <p className="text-xs text-navy-400">
                                                                    {DOCUMENT_TYPES[doc.type]?.label || doc.type} · {(doc.fileSize / 1024).toFixed(0)} KB · {new Date(doc.createdAt).toLocaleDateString("en-GB")}
                                                                    {doc.expiryDate && ` · Expires: ${new Date(doc.expiryDate).toLocaleDateString("en-GB")}`}
                                                                </p>
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                {doc.verified ? (
                                                                    <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-green-100 text-green-700 flex items-center gap-1">
                                                                        <CheckCircle className="h-3 w-3" /> Verified
                                                                    </span>
                                                                ) : (
                                                                    <button
                                                                        onClick={() => verifyDocument(doc.id)}
                                                                        className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-yellow-100 text-yellow-700 hover:bg-yellow-200 transition-colors"
                                                                    >
                                                                        Verify
                                                                    </button>
                                                                )}
                                                                <a
                                                                    href={doc.filePath}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="p-1.5 rounded-lg hover:bg-zenith-100 text-navy-400 hover:text-zenith-600 transition-colors"
                                                                    title="View"
                                                                >
                                                                    <Eye className="h-4 w-4" />
                                                                </a>
                                                                <a
                                                                    href={doc.filePath}
                                                                    download={doc.fileName}
                                                                    className="p-1.5 rounded-lg hover:bg-zenith-100 text-navy-400 hover:text-zenith-600 transition-colors"
                                                                    title="Download"
                                                                >
                                                                    <Download className="h-4 w-4" />
                                                                </a>
                                                                {deleteConfirm === doc.id ? (
                                                                    <div className="flex items-center gap-1">
                                                                        <button
                                                                            onClick={() => deleteDocument(doc.id)}
                                                                            className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-red-100 text-red-700 hover:bg-red-200"
                                                                        >
                                                                            Confirm
                                                                        </button>
                                                                        <button
                                                                            onClick={() => setDeleteConfirm(null)}
                                                                            className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-gray-100 text-gray-600"
                                                                        >
                                                                            Cancel
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <button
                                                                        onClick={() => setDeleteConfirm(doc.id)}
                                                                        className="p-1.5 rounded-lg hover:bg-red-50 text-navy-400 hover:text-red-600 transition-colors"
                                                                        title="Delete"
                                                                    >
                                                                        <Trash2 className="h-4 w-4" />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── Onboarding Tab ── */}
                    {tab === "onboarding" && (
                        <div>
                            {/* Progress header */}
                            <div className="rounded-2xl border border-zenith-100 p-6 mb-8">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-display text-lg font-bold text-navy-900">Onboarding Progress</h3>
                                    <span className={`text-sm font-bold ${onboardingPct === 100 ? "text-green-600" : onboardingPct >= 50 ? "text-yellow-600" : "text-red-600"}`}>
                                        {completedItems}/{totalItems} ({onboardingPct}%)
                                    </span>
                                </div>
                                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${onboardingPct}%` }}
                                        transition={{ duration: 0.8, ease: "easeOut" }}
                                        className={`h-full rounded-full ${onboardingPct === 100 ? "bg-gradient-to-r from-green-400 to-green-500" : onboardingPct >= 50 ? "bg-gradient-to-r from-yellow-400 to-yellow-500" : "bg-gradient-to-r from-red-400 to-red-500"}`}
                                    />
                                </div>
                            </div>

                            {/* Checklist by category */}
                            {["onboarding", "compliance", "recruitment", "training"].map((cat) => {
                                const items = ONBOARDING_ITEMS.filter((item) => item.category === cat);
                                const catLabel = cat.charAt(0).toUpperCase() + cat.slice(1);
                                return (
                                    <div key={cat} className="rounded-2xl border border-zenith-100 overflow-hidden mb-4">
                                        <div className="bg-zenith-50 px-5 py-3 border-b border-zenith-100">
                                            <h4 className="font-semibold text-navy-900 text-sm">{catLabel}</h4>
                                        </div>
                                        <div className="divide-y divide-zenith-50">
                                            {items.map((item) => {
                                                const done = checklist[item.key] || false;
                                                return (
                                                    <button
                                                        key={item.key}
                                                        onClick={() => toggleChecklist(item.key)}
                                                        className="w-full flex items-center gap-4 px-5 py-3 text-left hover:bg-zenith-50/50 transition-colors"
                                                    >
                                                        {done ? (
                                                            <CheckCircle className="h-5 w-5 text-green-500 shrink-0" />
                                                        ) : (
                                                            <XCircle className="h-5 w-5 text-navy-300 shrink-0" />
                                                        )}
                                                        <span className={`text-sm ${done ? "text-navy-900 font-medium" : "text-navy-500"}`}>
                                                            {item.label}
                                                        </span>
                                                        {item.required && !done && (
                                                            <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-red-100 text-red-700 ml-auto">
                                                                Required
                                                            </span>
                                                        )}
                                                        {done && (
                                                            <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-green-100 text-green-700 ml-auto">
                                                                Complete
                                                            </span>
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* ── Compliance Tab ── */}
                    {tab === "compliance" && (
                        <div className="space-y-6">
                            {/* PVG */}
                            <div className="rounded-2xl border border-zenith-100 p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-display text-lg font-bold text-navy-900 flex items-center gap-2">
                                        <Shield className="h-5 w-5 text-zenith-500" /> PVG Scheme
                                    </h3>
                                    <span className={`text-xs px-3 py-1 rounded-full font-semibold ${staff.pvgVerified ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                                        {staff.pvgVerified ? "Verified" : "Not Verified"}
                                    </span>
                                </div>
                                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <label className="block text-xs text-navy-400 font-medium mb-1">PVG Member</label>
                                        <p className="text-navy-900 font-medium">{staff.pvgMember ? "Yes" : "No"}</p>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-navy-400 font-medium mb-1">Membership Number</label>
                                        <input
                                            type="text"
                                            defaultValue={staff.pvgMembershipNumber || ""}
                                            onBlur={(e) => saveField({ pvgMembershipNumber: e.target.value || null })}
                                            className="input-focus-ring w-full rounded-xl px-3 py-2 text-sm text-navy-900"
                                            placeholder="PVG number"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-navy-400 font-medium mb-1">PVG Date</label>
                                        <input
                                            type="date"
                                            defaultValue={staff.pvgDate || ""}
                                            onBlur={(e) => saveField({ pvgDate: e.target.value || null })}
                                            className="input-focus-ring w-full rounded-xl px-3 py-2 text-sm text-navy-900"
                                        />
                                    </div>
                                    <div className="flex items-end">
                                        <button
                                            onClick={() => saveField({ pvgVerified: !staff.pvgVerified })}
                                            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${staff.pvgVerified
                                                ? "bg-green-100 text-green-700 hover:bg-green-200"
                                                : "bg-zenith-100 text-zenith-700 hover:bg-zenith-200"
                                                }`}
                                        >
                                            {staff.pvgVerified ? "✓ Verified" : "Mark as Verified"}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* SSSC */}
                            <div className="rounded-2xl border border-zenith-100 p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-display text-lg font-bold text-navy-900 flex items-center gap-2">
                                        <Shield className="h-5 w-5 text-zenith-500" /> SSSC Registration
                                    </h3>
                                    <span className={`text-xs px-3 py-1 rounded-full font-semibold ${staff.ssscVerified ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                                        {staff.ssscVerified ? "Verified" : "Not Verified"}
                                    </span>
                                </div>
                                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <label className="block text-xs text-navy-400 font-medium mb-1">SSSC Registered</label>
                                        <p className="text-navy-900 font-medium">{staff.ssscRegistered ? "Yes" : "No"}</p>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-navy-400 font-medium mb-1">SSSC Number</label>
                                        <input
                                            type="text"
                                            defaultValue={staff.ssscNumber || ""}
                                            onBlur={(e) => saveField({ ssscNumber: e.target.value || null })}
                                            className="input-focus-ring w-full rounded-xl px-3 py-2 text-sm text-navy-900"
                                            placeholder="SSSC number"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-navy-400 font-medium mb-1">SSSC Expiry</label>
                                        <input
                                            type="date"
                                            defaultValue={staff.ssscExpiry || ""}
                                            onBlur={(e) => saveField({ ssscExpiry: e.target.value || null })}
                                            className="input-focus-ring w-full rounded-xl px-3 py-2 text-sm text-navy-900"
                                        />
                                    </div>
                                    <div className="flex items-end">
                                        <button
                                            onClick={() => saveField({ ssscVerified: !staff.ssscVerified })}
                                            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${staff.ssscVerified
                                                ? "bg-green-100 text-green-700 hover:bg-green-200"
                                                : "bg-zenith-100 text-zenith-700 hover:bg-zenith-200"
                                                }`}
                                        >
                                            {staff.ssscVerified ? "✓ Verified" : "Mark as Verified"}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Right to Work */}
                            <div className="rounded-2xl border border-zenith-100 p-6">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-display text-lg font-bold text-navy-900 flex items-center gap-2">
                                        <Shield className="h-5 w-5 text-zenith-500" /> Right to Work
                                    </h3>
                                    <span className={`text-xs px-3 py-1 rounded-full font-semibold ${staff.rightToWorkVerified ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                                        {staff.rightToWorkVerified ? "Verified" : "Not Verified"}
                                    </span>
                                </div>
                                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <label className="block text-xs text-navy-400 font-medium mb-1">Has Right to Work</label>
                                        <p className="text-navy-900 font-medium">{staff.rightToWork ? "Yes" : "No"} {staff.rightToWorkType ? `(${staff.rightToWorkType})` : ""}</p>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-navy-400 font-medium mb-1">Expiry Date</label>
                                        <input
                                            type="date"
                                            defaultValue={staff.rightToWorkExpiry || ""}
                                            onBlur={(e) => saveField({ rightToWorkExpiry: e.target.value || null })}
                                            className="input-focus-ring w-full rounded-xl px-3 py-2 text-sm text-navy-900"
                                        />
                                    </div>
                                    <div className="sm:col-span-2 flex items-end">
                                        <button
                                            onClick={() => saveField({ rightToWorkVerified: !staff.rightToWorkVerified })}
                                            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${staff.rightToWorkVerified
                                                ? "bg-green-100 text-green-700 hover:bg-green-200"
                                                : "bg-zenith-100 text-zenith-700 hover:bg-zenith-200"
                                                }`}
                                        >
                                            {staff.rightToWorkVerified ? "✓ Verified" : "Mark as Verified"}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Additional */}
                            <div className="rounded-2xl border border-zenith-100 p-6">
                                <h3 className="font-display text-lg font-bold text-navy-900 mb-4">Other</h3>
                                <div className="grid sm:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <label className="block text-xs text-navy-400 font-medium mb-1">NMC Registered</label>
                                        <p className="text-navy-900">{staff.nmcRegistered ? `Yes (PIN: ${staff.nmcPinNumber || "—"})` : "No"}</p>
                                    </div>
                                    <div>
                                        <label className="block text-xs text-navy-400 font-medium mb-1">Driving Licence / Own Vehicle</label>
                                        <p className="text-navy-900">{staff.hasDrivingLicense ? "Licence ✓" : "No Licence"} · {staff.hasOwnVehicle ? "Vehicle ✓" : "No Vehicle"}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* ── Upload Modal ── */}
            <AnimatePresence>
                {uploadModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.97, y: 16 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.97, y: 16 }}
                            transition={{ duration: 0.2 }}
                            className="bg-white rounded-2xl max-w-lg w-full p-6 relative max-h-[90vh] overflow-y-auto">
                            <button onClick={() => { setUploadModal(false); resetUploadForm(); }} className="absolute top-4 right-4 text-navy-400 hover:text-navy-700">
                                <X className="h-5 w-5" />
                            </button>
                            <h3 className="font-display text-lg font-bold text-navy-900 mb-6">Upload Document</h3>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs text-navy-400 font-medium mb-1">Category</label>
                                    <select
                                        value={uploadCategory}
                                        onChange={(e) => { setUploadCategory(e.target.value); setUploadType("other"); }}
                                        className="input-focus-ring w-full rounded-xl px-4 py-2.5 text-sm text-navy-900 bg-white"
                                    >
                                        {DOCUMENT_CATEGORIES.map(({ value, label }) => (
                                            <option key={value} value={value}>{label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs text-navy-400 font-medium mb-1">Document Type</label>
                                    <select
                                        value={uploadType}
                                        onChange={(e) => setUploadType(e.target.value)}
                                        className="input-focus-ring w-full rounded-xl px-4 py-2.5 text-sm text-navy-900 bg-white"
                                    >
                                        {typesForCategory.map(([key, { label }]) => (
                                            <option key={key} value={key}>{label}</option>
                                        ))}
                                        <option value="other">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs text-navy-400 font-medium mb-1">Document Name</label>
                                    <input
                                        type="text"
                                        value={uploadName}
                                        onChange={(e) => setUploadName(e.target.value)}
                                        className="input-focus-ring w-full rounded-xl px-4 py-2.5 text-sm text-navy-900"
                                        placeholder="e.g. PVG Certificate - Jane Smith"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs text-navy-400 font-medium mb-1">Expiry Date (optional)</label>
                                    <input
                                        type="date"
                                        value={uploadExpiry}
                                        onChange={(e) => setUploadExpiry(e.target.value)}
                                        className="input-focus-ring w-full rounded-xl px-4 py-2.5 text-sm text-navy-900"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs text-navy-400 font-medium mb-1">Notes (optional)</label>
                                    <textarea
                                        rows={2}
                                        value={uploadNotes}
                                        onChange={(e) => setUploadNotes(e.target.value)}
                                        className="input-focus-ring w-full rounded-xl px-4 py-2.5 text-sm text-navy-900 resize-y"
                                        placeholder="Any additional notes..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs text-navy-400 font-medium mb-1">File</label>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.txt,.rtf,.xls,.xlsx"
                                        onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                                        className="w-full text-sm text-navy-900 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-zenith-50 file:text-zenith-700 hover:file:bg-zenith-100"
                                    />
                                    <p className="text-xs text-navy-400 mt-1">Max 10MB. PDF, Word, Excel, or Image files.</p>
                                </div>
                            </div>

                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => { setUploadModal(false); resetUploadForm(); }}
                                    className="flex-1 rounded-xl border border-zenith-200 px-4 py-2.5 text-sm font-semibold text-navy-700 hover:bg-zenith-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleUpload}
                                    disabled={!uploadFile || uploading}
                                    className="btn-shimmer flex-1 rounded-xl bg-gradient-to-r from-zenith-500 to-zenith-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all disabled:opacity-50"
                                >
                                    {uploading ? (
                                        <span className="flex items-center justify-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Uploading...</span>
                                    ) : (
                                        <span className="flex items-center justify-center gap-2"><Upload className="h-4 w-4" /> Upload</span>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
