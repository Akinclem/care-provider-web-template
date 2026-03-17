"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
    ArrowLeft, Save, Loader2, Calendar, Clock, Users,
    ClipboardList, RefreshCw,
} from "lucide-react";
import { motion } from "framer-motion";

interface ClientOption {
    id: string;
    firstName: string;
    lastName: string;
    careType: string;
    postcode: string;
}

interface StaffOption {
    id: string;
    firstName: string;
    lastName: string;
    role: string;
}

const VISIT_TYPES = [
    { value: "personal_care", label: "Personal Care" },
    { value: "medication", label: "Medication" },
    { value: "companionship", label: "Companionship" },
    { value: "domestic", label: "Domestic" },
    { value: "complex_care", label: "Complex Care" },
    { value: "respite", label: "Respite" },
];

const RECURRENCE_OPTIONS = [
    { value: "none", label: "No Recurrence (One-off)" },
    { value: "daily", label: "Daily (for next 4 weeks)" },
    { value: "weekly", label: "Weekly (for next 4 weeks)" },
    { value: "fortnightly", label: "Fortnightly (for next 4 weeks)" },
];

export default function NewVisitPageWrapper() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-zenith-400" /></div>}>
            <NewVisitPage />
        </Suspense>
    );
}

function NewVisitPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const preselectedClientId = searchParams.get("clientId") || "";

    const [clients, setClients] = useState<ClientOption[]>([]);
    const [staff, setStaff] = useState<StaffOption[]>([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        clientId: preselectedClientId,
        staffId: "",
        date: new Date().toISOString().split("T")[0],
        startTime: "09:00",
        endTime: "10:00",
        visitType: "personal_care",
        tasks: "",
        notes: "",
        recurrence: "none",
    });

    useEffect(() => {
        fetch("/api/clients").then((r) => r.json()).then((d) => setClients(Array.isArray(d) ? d : [])).catch(() => {});
        fetch("/api/staff").then((r) => r.json()).then((d) => setStaff(Array.isArray(d) ? d : [])).catch(() => {});
    }, []);

    function update(field: string, value: string) {
        setForm((prev) => ({ ...prev, [field]: value }));
    }

    // Auto-calculate duration display
    function getDuration(): string {
        const [sh, sm] = form.startTime.split(":").map(Number);
        const [eh, em] = form.endTime.split(":").map(Number);
        let mins = (eh * 60 + em) - (sh * 60 + sm);
        if (mins < 0) mins += 24 * 60;
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        return h > 0 ? `${h}h ${m}m` : `${m}m`;
    }

    function getVisitCount(): number {
        if (form.recurrence === "none") return 1;
        if (form.recurrence === "daily") return 28;
        if (form.recurrence === "weekly") return 4;
        return 4; // fortnightly = 4 occurrences over 8 weeks but task says 4 weeks
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setError("");

        const selectedStaff = staff.find((s) => s.id === form.staffId);

        try {
            const payload = {
                ...form,
                staffName: selectedStaff ? `${selectedStaff.firstName} ${selectedStaff.lastName}` : null,
                tasks: form.tasks ? JSON.stringify(form.tasks.split(",").map((t) => t.trim()).filter(Boolean)) : null,
            };

            const res = await fetch("/api/scheduling", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            if (!res.ok) throw new Error("Failed to create visit(s)");
            router.push("/admin/scheduling");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong");
        } finally {
            setSaving(false);
        }
    }

    const inputClass =
        "w-full rounded-xl border border-zenith-200 px-4 py-3 text-sm focus:border-zenith-500 focus:ring-2 focus:ring-zenith-200 transition-all";
    const labelClass = "block text-sm font-semibold text-navy-700 mb-1.5";

    return (
        <>
            <section className="page-header relative overflow-hidden">
                <div className="absolute inset-0 gradient-mesh pointer-events-none" />
                <div className="absolute -top-20 right-0 w-[600px] h-[600px] bg-zenith-500/10 rounded-full blur-3xl animate-pulse-soft pointer-events-none" />
                <div className="absolute bottom-0 left-10 w-[400px] h-[400px] bg-care-500/8 rounded-full blur-3xl pointer-events-none" />
                <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-sm text-zenith-300 backdrop-blur-sm mb-4">
                            <Calendar className="h-4 w-4" />
                            Scheduling
                        </div>
                        <h1 className="font-display text-4xl sm:text-5xl font-bold">
                            Schedule{" "}
                            <span className="bg-gradient-to-r from-zenith-300 via-care-400 to-gold-300 bg-clip-text text-transparent">
                                Visit
                            </span>
                        </h1>
                        <p className="mt-4 text-lg text-navy-200">
                            Create a new care visit or set up recurring visits.
                        </p>
                    </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
                    <svg viewBox="0 0 1440 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
                        <path d="M0 40L1440 40L1440 20C1440 20 1200 0 720 0C240 0 0 20 0 20L0 40Z" fill="white" />
                    </svg>
                </div>
            </section>

            <section className="bg-white py-12 sm:py-16">
                <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/admin/scheduling"
                        className="inline-flex items-center gap-2 text-sm font-medium text-navy-500 hover:text-zenith-600 transition-colors mb-8"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Rota
                    </Link>

                    {error && (
                        <div className="mb-6 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Client & Carer */}
                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="rounded-2xl border border-zenith-100 p-6"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-zenith-500 to-zenith-600 text-white flex items-center justify-center">
                                    <Users className="h-5 w-5" />
                                </div>
                                <h2 className="font-display text-xl font-bold text-navy-900">Client & Carer</h2>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-5">
                                <div>
                                    <label className={labelClass}>Client *</label>
                                    <select required value={form.clientId} onChange={(e) => update("clientId", e.target.value)} className={inputClass}>
                                        <option value="">Select a client...</option>
                                        {clients.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.firstName} {c.lastName} ({c.postcode})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>Assigned Carer</label>
                                    <select value={form.staffId} onChange={(e) => update("staffId", e.target.value)} className={inputClass}>
                                        <option value="">Unassigned</option>
                                        {staff.map((s) => (
                                            <option key={s.id} value={s.id}>
                                                {s.firstName} {s.lastName} - {s.role}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </motion.div>

                        {/* Schedule */}
                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.08 }}
                            className="rounded-2xl border border-zenith-100 p-6"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-care-500 to-care-600 text-white flex items-center justify-center">
                                    <Clock className="h-5 w-5" />
                                </div>
                                <h2 className="font-display text-xl font-bold text-navy-900">Schedule</h2>
                            </div>
                            <div className="grid sm:grid-cols-3 gap-5">
                                <div>
                                    <label className={labelClass}>Date *</label>
                                    <input type="date" required value={form.date} onChange={(e) => update("date", e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>Start Time *</label>
                                    <input type="time" required value={form.startTime} onChange={(e) => update("startTime", e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>End Time *</label>
                                    <input type="time" required value={form.endTime} onChange={(e) => update("endTime", e.target.value)} className={inputClass} />
                                </div>
                            </div>
                            <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-zenith-50 px-3 py-2 text-sm text-zenith-700">
                                <Clock className="h-4 w-4" />
                                Duration: <span className="font-bold">{getDuration()}</span>
                            </div>
                        </motion.div>

                        {/* Visit Details */}
                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.16 }}
                            className="rounded-2xl border border-zenith-100 p-6"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-sunset-500 to-gold-500 text-white flex items-center justify-center">
                                    <ClipboardList className="h-5 w-5" />
                                </div>
                                <h2 className="font-display text-xl font-bold text-navy-900">Visit Details</h2>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-5">
                                <div>
                                    <label className={labelClass}>Visit Type</label>
                                    <select value={form.visitType} onChange={(e) => update("visitType", e.target.value)} className={inputClass}>
                                        {VISIT_TYPES.map((vt) => (
                                            <option key={vt.value} value={vt.value}>{vt.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>Tasks</label>
                                    <input type="text" placeholder="Comma-separated: washing, dressing, medication..." value={form.tasks} onChange={(e) => update("tasks", e.target.value)} className={inputClass} />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className={labelClass}>Notes</label>
                                    <textarea rows={3} value={form.notes} onChange={(e) => update("notes", e.target.value)} className={inputClass} />
                                </div>
                            </div>
                        </motion.div>

                        {/* Recurrence */}
                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.24 }}
                            className="rounded-2xl border border-zenith-100 p-6"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500 to-green-600 text-white flex items-center justify-center">
                                    <RefreshCw className="h-5 w-5" />
                                </div>
                                <h2 className="font-display text-xl font-bold text-navy-900">Recurrence</h2>
                            </div>
                            <div>
                                <label className={labelClass}>Repeat Pattern</label>
                                <select value={form.recurrence} onChange={(e) => update("recurrence", e.target.value)} className={inputClass}>
                                    {RECURRENCE_OPTIONS.map((r) => (
                                        <option key={r.value} value={r.value}>{r.label}</option>
                                    ))}
                                </select>
                            </div>
                            {form.recurrence !== "none" && (
                                <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-700">
                                    <RefreshCw className="h-4 w-4" />
                                    This will create <span className="font-bold">{getVisitCount()} visits</span> starting from {form.date}
                                </div>
                            )}
                        </motion.div>

                        {/* Submit */}
                        <div className="flex items-center justify-end gap-4">
                            <Link
                                href="/admin/scheduling"
                                className="rounded-xl border-2 border-zenith-200 px-6 py-3 text-sm font-semibold text-navy-700 hover:bg-zenith-50 transition-all"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-care-500 to-care-600 px-6 py-3 text-sm font-semibold text-white hover:from-care-600 hover:to-care-700 transition-all shadow-lg disabled:opacity-60"
                            >
                                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                {saving ? "Creating..." : `Create ${getVisitCount() > 1 ? `${getVisitCount()} Visits` : "Visit"}`}
                            </button>
                        </div>
                    </form>
                </div>
            </section>
        </>
    );
}
