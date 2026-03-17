"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
    ArrowLeft, Loader2, Heart, User, Phone, MapPin, Clock,
    ClipboardList, Calendar, Edit3, Save, X, Trash2, Plus,
    Activity, AlertTriangle,
} from "lucide-react";
import { motion } from "framer-motion";

interface Visit {
    id: string;
    date: string;
    startTime: string;
    endTime: string;
    duration: number;
    visitType: string;
    status: string;
    staffName: string | null;
    staffId: string | null;
    notes: string | null;
}

interface Client {
    id: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string | null;
    phone: string | null;
    email: string | null;
    address: string;
    city: string;
    postcode: string;
    emergencyContact: string | null;
    gpDetails: string | null;
    careType: string;
    careLevel: string;
    weeklyHours: number;
    carePlan: string | null;
    specialRequirements: string | null;
    riskAssessment: string | null;
    genderPreference: string | null;
    status: string;
    startDate: string | null;
    endDate: string | null;
    localAuthority: string | null;
    visits: Visit[];
    createdAt: string;
}

const CARE_TYPE_LABELS: Record<string, string> = {
    domiciliary: "Domiciliary",
    live_in: "Live-in Care",
    dementia: "Dementia Care",
    complex: "Complex Care",
    respite: "Respite",
    supported_living: "Supported Living",
};

const VISIT_TYPE_LABELS: Record<string, string> = {
    personal_care: "Personal Care",
    medication: "Medication",
    companionship: "Companionship",
    domestic: "Domestic",
    complex_care: "Complex Care",
    respite: "Respite",
};

const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
    active: { bg: "bg-green-100", text: "text-green-700" },
    assessment: { bg: "bg-blue-100", text: "text-blue-700" },
    paused: { bg: "bg-amber-100", text: "text-amber-700" },
    discharged: { bg: "bg-gray-100", text: "text-gray-700" },
};

const VISIT_STATUS_STYLES: Record<string, { bg: string; text: string }> = {
    scheduled: { bg: "bg-blue-100", text: "text-blue-700" },
    confirmed: { bg: "bg-green-100", text: "text-green-700" },
    in_progress: { bg: "bg-amber-100", text: "text-amber-700" },
    completed: { bg: "bg-gray-100", text: "text-gray-600" },
    missed: { bg: "bg-red-100", text: "text-red-700" },
    cancelled: { bg: "bg-pink-100", text: "text-pink-700" },
};

export default function ClientDetailPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const [client, setClient] = useState<Client | null>(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [editForm, setEditForm] = useState<Record<string, string>>({});

    useEffect(() => {
        fetchClient();
    }, [id]);

    async function fetchClient() {
        try {
            const res = await fetch(`/api/clients/${id}`);
            if (!res.ok) throw new Error();
            const data = await res.json();
            setClient(data);
        } catch {
            setClient(null);
        } finally {
            setLoading(false);
        }
    }

    function startEditing() {
        if (!client) return;
        setEditForm({
            firstName: client.firstName,
            lastName: client.lastName,
            dateOfBirth: client.dateOfBirth || "",
            phone: client.phone || "",
            email: client.email || "",
            address: client.address,
            city: client.city,
            postcode: client.postcode,
            emergencyContact: client.emergencyContact || "",
            gpDetails: client.gpDetails || "",
            careType: client.careType,
            careLevel: client.careLevel,
            weeklyHours: String(client.weeklyHours),
            carePlan: client.carePlan || "",
            specialRequirements: client.specialRequirements || "",
            riskAssessment: client.riskAssessment || "",
            genderPreference: client.genderPreference || "",
            status: client.status,
            startDate: client.startDate || "",
            endDate: client.endDate || "",
            localAuthority: client.localAuthority || "",
        });
        setEditing(true);
    }

    async function saveEdit() {
        setSaving(true);
        try {
            const res = await fetch(`/api/clients/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(editForm),
            });
            if (!res.ok) throw new Error();
            await fetchClient();
            setEditing(false);
        } catch { /* ignore */ }
        finally { setSaving(false); }
    }

    async function deleteClient() {
        if (!confirm("Are you sure you want to delete this client? This will also delete all their visits.")) return;
        try {
            await fetch(`/api/clients/${id}`, { method: "DELETE" });
            router.push("/admin/clients");
        } catch { /* ignore */ }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-navy-950 via-navy-900 to-zenith-900">
                <Loader2 className="h-8 w-8 animate-spin text-zenith-400" />
                <p className="text-navy-300 text-sm">Loading client...</p>
            </div>
        );
    }

    if (!client) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-4">
                <AlertTriangle className="h-12 w-12 text-amber-400" />
                <p className="text-navy-600 font-medium">Client not found</p>
                <Link href="/admin/clients" className="text-zenith-600 text-sm hover:underline">
                    Back to clients
                </Link>
            </div>
        );
    }

    const st = STATUS_STYLES[client.status] || STATUS_STYLES.active;
    const inputClass =
        "w-full rounded-xl border border-zenith-200 px-4 py-2.5 text-sm focus:border-zenith-500 focus:ring-2 focus:ring-zenith-200 transition-all";

    const upcomingVisits = client.visits.filter(
        (v) => v.date >= new Date().toISOString().split("T")[0] && v.status !== "cancelled"
    );
    const pastVisits = client.visits.filter(
        (v) => v.date < new Date().toISOString().split("T")[0] || v.status === "completed"
    );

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
                                <Heart className="h-4 w-4" />
                                Client Management
                            </div>
                            <h1 className="font-display text-4xl sm:text-5xl font-bold">
                                {client.firstName}{" "}
                                <span className="bg-gradient-to-r from-zenith-300 via-care-400 to-gold-300 bg-clip-text text-transparent">
                                    {client.lastName}
                                </span>
                            </h1>
                            <div className="mt-3 flex items-center gap-3">
                                <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${st.bg} ${st.text}`}>
                                    {client.status.charAt(0).toUpperCase() + client.status.slice(1)}
                                </span>
                                <span className="text-navy-300 text-sm">
                                    {CARE_TYPE_LABELS[client.careType] || client.careType}
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Link
                                href="/admin/clients"
                                className="inline-flex items-center gap-2 rounded-xl border-2 border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 hover:border-white/40 transition-all"
                            >
                                <ArrowLeft className="h-4 w-4" />
                                All Clients
                            </Link>
                            {!editing && (
                                <button
                                    onClick={startEditing}
                                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-zenith-500 to-zenith-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-zenith-600 hover:to-zenith-700 transition-all shadow-lg"
                                >
                                    <Edit3 className="h-4 w-4" />
                                    Edit
                                </button>
                            )}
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
                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Client Info */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Personal & Contact */}
                            <motion.div
                                initial={{ opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5 }}
                                className="rounded-2xl border border-zenith-100 p-6"
                            >
                                <div className="flex items-center gap-3 mb-5">
                                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-zenith-500 to-zenith-600 text-white flex items-center justify-center">
                                        <User className="h-5 w-5" />
                                    </div>
                                    <h2 className="font-display text-xl font-bold text-navy-900">Personal Details</h2>
                                </div>
                                {editing ? (
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">First Name</label>
                                            <input className={inputClass} value={editForm.firstName} onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">Last Name</label>
                                            <input className={inputClass} value={editForm.lastName} onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">Date of Birth</label>
                                            <input type="date" className={inputClass} value={editForm.dateOfBirth} onChange={(e) => setEditForm({ ...editForm, dateOfBirth: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">Phone</label>
                                            <input className={inputClass} value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">Email</label>
                                            <input className={inputClass} value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">Address</label>
                                            <input className={inputClass} value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">City</label>
                                            <input className={inputClass} value={editForm.city} onChange={(e) => setEditForm({ ...editForm, city: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">Postcode</label>
                                            <input className={inputClass} value={editForm.postcode} onChange={(e) => setEditForm({ ...editForm, postcode: e.target.value })} />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">Emergency Contact</label>
                                            <input className={inputClass} value={editForm.emergencyContact} onChange={(e) => setEditForm({ ...editForm, emergencyContact: e.target.value })} />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">GP Details</label>
                                            <input className={inputClass} value={editForm.gpDetails} onChange={(e) => setEditForm({ ...editForm, gpDetails: e.target.value })} />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        {[
                                            { label: "Date of Birth", value: client.dateOfBirth || "Not set" },
                                            { label: "Phone", value: client.phone || "Not set" },
                                            { label: "Email", value: client.email || "Not set" },
                                            { label: "Address", value: `${client.address}, ${client.city}` },
                                            { label: "Postcode", value: client.postcode },
                                            { label: "Emergency Contact", value: client.emergencyContact || "Not set" },
                                            { label: "GP Details", value: client.gpDetails || "Not set" },
                                        ].map((item) => (
                                            <div key={item.label}>
                                                <p className="text-xs font-semibold text-navy-400 uppercase tracking-wider">{item.label}</p>
                                                <p className="text-sm text-navy-800 mt-0.5">{item.value}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </motion.div>

                            {/* Care Needs */}
                            <motion.div
                                initial={{ opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.08 }}
                                className="rounded-2xl border border-zenith-100 p-6"
                            >
                                <div className="flex items-center gap-3 mb-5">
                                    <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-care-500 to-care-600 text-white flex items-center justify-center">
                                        <ClipboardList className="h-5 w-5" />
                                    </div>
                                    <h2 className="font-display text-xl font-bold text-navy-900">Care Needs</h2>
                                </div>
                                {editing ? (
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">Care Type</label>
                                            <select className={inputClass} value={editForm.careType} onChange={(e) => setEditForm({ ...editForm, careType: e.target.value })}>
                                                {Object.entries(CARE_TYPE_LABELS).map(([k, v]) => (
                                                    <option key={k} value={k}>{v}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">Care Level</label>
                                            <select className={inputClass} value={editForm.careLevel} onChange={(e) => setEditForm({ ...editForm, careLevel: e.target.value })}>
                                                <option value="standard">Standard</option>
                                                <option value="enhanced">Enhanced</option>
                                                <option value="complex">Complex</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">Weekly Hours</label>
                                            <input type="number" step="0.5" className={inputClass} value={editForm.weeklyHours} onChange={(e) => setEditForm({ ...editForm, weeklyHours: e.target.value })} />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">Status</label>
                                            <select className={inputClass} value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}>
                                                <option value="assessment">Assessment</option>
                                                <option value="active">Active</option>
                                                <option value="paused">Paused</option>
                                                <option value="discharged">Discharged</option>
                                            </select>
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">Care Plan</label>
                                            <textarea rows={3} className={inputClass} value={editForm.carePlan} onChange={(e) => setEditForm({ ...editForm, carePlan: e.target.value })} />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">Special Requirements</label>
                                            <textarea rows={2} className={inputClass} value={editForm.specialRequirements} onChange={(e) => setEditForm({ ...editForm, specialRequirements: e.target.value })} />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <label className="block text-xs font-semibold text-navy-500 mb-1">Risk Assessment</label>
                                            <textarea rows={2} className={inputClass} value={editForm.riskAssessment} onChange={(e) => setEditForm({ ...editForm, riskAssessment: e.target.value })} />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="grid sm:grid-cols-3 gap-4">
                                            <div>
                                                <p className="text-xs font-semibold text-navy-400 uppercase tracking-wider">Care Type</p>
                                                <p className="text-sm text-navy-800 mt-0.5">{CARE_TYPE_LABELS[client.careType] || client.careType}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold text-navy-400 uppercase tracking-wider">Care Level</p>
                                                <p className="text-sm text-navy-800 mt-0.5 capitalize">{client.careLevel}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold text-navy-400 uppercase tracking-wider">Weekly Hours</p>
                                                <p className="text-sm text-navy-800 mt-0.5">{client.weeklyHours}h</p>
                                            </div>
                                        </div>
                                        {client.carePlan && (
                                            <div>
                                                <p className="text-xs font-semibold text-navy-400 uppercase tracking-wider">Care Plan</p>
                                                <p className="text-sm text-navy-700 mt-1 whitespace-pre-wrap">{client.carePlan}</p>
                                            </div>
                                        )}
                                        {client.specialRequirements && (
                                            <div>
                                                <p className="text-xs font-semibold text-navy-400 uppercase tracking-wider">Special Requirements</p>
                                                <p className="text-sm text-navy-700 mt-1 whitespace-pre-wrap">{client.specialRequirements}</p>
                                            </div>
                                        )}
                                        {client.riskAssessment && (
                                            <div>
                                                <p className="text-xs font-semibold text-navy-400 uppercase tracking-wider">Risk Assessment</p>
                                                <p className="text-sm text-navy-700 mt-1 whitespace-pre-wrap">{client.riskAssessment}</p>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </motion.div>

                            {editing && (
                                <div className="flex items-center justify-end gap-3">
                                    <button onClick={() => setEditing(false)} className="inline-flex items-center gap-2 rounded-xl border-2 border-zenith-200 px-5 py-2.5 text-sm font-semibold text-navy-700 hover:bg-zenith-50 transition-all">
                                        <X className="h-4 w-4" /> Cancel
                                    </button>
                                    <button onClick={saveEdit} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-care-500 to-care-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-care-600 hover:to-care-700 transition-all shadow-lg disabled:opacity-60">
                                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                        {saving ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Sidebar */}
                        <div className="space-y-6">
                            {/* Quick Info */}
                            <motion.div
                                initial={{ opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.16 }}
                                className="rounded-2xl border border-zenith-100 p-6"
                            >
                                <h3 className="font-display text-lg font-bold text-navy-900 mb-4">Quick Info</h3>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3">
                                        <MapPin className="h-4 w-4 text-navy-400" />
                                        <span className="text-sm text-navy-700">{client.postcode}, {client.city}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Clock className="h-4 w-4 text-navy-400" />
                                        <span className="text-sm text-navy-700">{client.weeklyHours} hours/week</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Calendar className="h-4 w-4 text-navy-400" />
                                        <span className="text-sm text-navy-700">{client.visits.length} total visits</span>
                                    </div>
                                    {client.genderPreference && (
                                        <div className="flex items-center gap-3">
                                            <User className="h-4 w-4 text-navy-400" />
                                            <span className="text-sm text-navy-700 capitalize">{client.genderPreference} carer preferred</span>
                                        </div>
                                    )}
                                    {client.localAuthority && (
                                        <div className="flex items-center gap-3">
                                            <Activity className="h-4 w-4 text-navy-400" />
                                            <span className="text-sm text-navy-700">{client.localAuthority}</span>
                                        </div>
                                    )}
                                </div>
                            </motion.div>

                            {/* Actions */}
                            <motion.div
                                initial={{ opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: 0.24 }}
                                className="rounded-2xl border border-zenith-100 p-6 space-y-3"
                            >
                                <h3 className="font-display text-lg font-bold text-navy-900 mb-4">Actions</h3>
                                <Link
                                    href={`/admin/scheduling/new?clientId=${client.id}`}
                                    className="flex items-center gap-2 w-full rounded-xl bg-gradient-to-r from-care-500 to-care-600 px-4 py-3 text-sm font-semibold text-white hover:from-care-600 hover:to-care-700 transition-all shadow-lg"
                                >
                                    <Plus className="h-4 w-4" />
                                    Schedule New Visit
                                </Link>
                                <Link
                                    href="/admin/scheduling"
                                    className="flex items-center gap-2 w-full rounded-xl border-2 border-zenith-200 px-4 py-3 text-sm font-semibold text-navy-700 hover:bg-zenith-50 transition-all"
                                >
                                    <Calendar className="h-4 w-4" />
                                    View Rota
                                </Link>
                                <button
                                    onClick={deleteClient}
                                    className="flex items-center gap-2 w-full rounded-xl border-2 border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 transition-all"
                                >
                                    <Trash2 className="h-4 w-4" />
                                    Delete Client
                                </button>
                            </motion.div>
                        </div>
                    </div>

                    {/* Visits Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.32 }}
                        className="mt-10"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-sunset-500 to-gold-500 text-white flex items-center justify-center">
                                    <Calendar className="h-5 w-5" />
                                </div>
                                <h2 className="font-display text-xl font-bold text-navy-900">Scheduled Visits</h2>
                            </div>
                            <Link
                                href={`/admin/scheduling/new?clientId=${client.id}`}
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-care-500 to-care-600 px-4 py-2 text-sm font-semibold text-white hover:from-care-600 hover:to-care-700 transition-all"
                            >
                                <Plus className="h-4 w-4" />
                                Add Visit
                            </Link>
                        </div>

                        {upcomingVisits.length === 0 && pastVisits.length === 0 ? (
                            <div className="text-center py-12 rounded-2xl border border-zenith-100">
                                <Calendar className="h-10 w-10 text-navy-200 mx-auto mb-3" />
                                <p className="text-navy-500 font-medium">No visits scheduled</p>
                                <p className="text-navy-400 text-sm mt-1">Schedule a visit to get started</p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {upcomingVisits.length > 0 && (
                                    <div>
                                        <h3 className="text-sm font-semibold text-navy-500 uppercase tracking-wider mb-3">Upcoming</h3>
                                        <div className="space-y-2">
                                            {upcomingVisits.map((v) => {
                                                const vs = VISIT_STATUS_STYLES[v.status] || VISIT_STATUS_STYLES.scheduled;
                                                return (
                                                    <div key={v.id} className="flex items-center justify-between rounded-xl border border-zenith-100 p-4 hover:shadow-md transition-all">
                                                        <div className="flex items-center gap-4">
                                                            <div className="text-center min-w-[60px]">
                                                                <p className="text-xs text-navy-400">{new Date(v.date + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short" })}</p>
                                                                <p className="text-lg font-bold text-navy-900">{new Date(v.date + "T00:00:00").getDate()}</p>
                                                                <p className="text-xs text-navy-400">{new Date(v.date + "T00:00:00").toLocaleDateString("en-GB", { month: "short" })}</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-semibold text-navy-900">
                                                                    {v.startTime} - {v.endTime}
                                                                    <span className="text-navy-400 font-normal ml-2">({v.duration} min)</span>
                                                                </p>
                                                                <p className="text-xs text-navy-500 mt-0.5">
                                                                    {VISIT_TYPE_LABELS[v.visitType] || v.visitType}
                                                                    {v.staffName && ` - ${v.staffName}`}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${vs.bg} ${vs.text}`}>
                                                            {v.status.replace("_", " ")}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                                {pastVisits.length > 0 && (
                                    <div>
                                        <h3 className="text-sm font-semibold text-navy-500 uppercase tracking-wider mb-3">Past Visits</h3>
                                        <div className="space-y-2">
                                            {pastVisits.slice(0, 10).map((v) => {
                                                const vs = VISIT_STATUS_STYLES[v.status] || VISIT_STATUS_STYLES.completed;
                                                return (
                                                    <div key={v.id} className="flex items-center justify-between rounded-xl border border-zenith-50 p-4 opacity-75">
                                                        <div className="flex items-center gap-4">
                                                            <div className="text-center min-w-[60px]">
                                                                <p className="text-xs text-navy-400">{new Date(v.date + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short" })}</p>
                                                                <p className="text-lg font-bold text-navy-700">{new Date(v.date + "T00:00:00").getDate()}</p>
                                                                <p className="text-xs text-navy-400">{new Date(v.date + "T00:00:00").toLocaleDateString("en-GB", { month: "short" })}</p>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm text-navy-700">
                                                                    {v.startTime} - {v.endTime}
                                                                </p>
                                                                <p className="text-xs text-navy-400 mt-0.5">
                                                                    {VISIT_TYPE_LABELS[v.visitType] || v.visitType}
                                                                    {v.staffName && ` - ${v.staffName}`}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${vs.bg} ${vs.text}`}>
                                                            {v.status.replace("_", " ")}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </motion.div>
                </div>
            </section>
        </>
    );
}
