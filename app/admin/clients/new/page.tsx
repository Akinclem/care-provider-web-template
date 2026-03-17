"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowLeft, Save, Loader2, Heart, User, Phone, MapPin,
    ClipboardList, Settings, Activity,
} from "lucide-react";
import { motion } from "framer-motion";

const CARE_TYPES = [
    { value: "domiciliary", label: "Domiciliary Care" },
    { value: "live_in", label: "Live-in Care" },
    { value: "dementia", label: "Dementia Care" },
    { value: "complex", label: "Complex Care" },
    { value: "respite", label: "Respite Care" },
    { value: "supported_living", label: "Supported Living" },
];

const CARE_LEVELS = [
    { value: "standard", label: "Standard" },
    { value: "enhanced", label: "Enhanced" },
    { value: "complex", label: "Complex" },
];

const STATUSES = [
    { value: "assessment", label: "Assessment" },
    { value: "active", label: "Active" },
    { value: "paused", label: "Paused" },
    { value: "discharged", label: "Discharged" },
];

const GENDER_PREFS = [
    { value: "", label: "No Preference" },
    { value: "male", label: "Male Carer" },
    { value: "female", label: "Female Carer" },
    { value: "no_preference", label: "No Preference" },
];

export default function NewClientPage() {
    const router = useRouter();
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        dateOfBirth: "",
        phone: "",
        email: "",
        address: "",
        city: "Glasgow",
        postcode: "",
        emergencyContact: "",
        gpDetails: "",
        careType: "domiciliary",
        careLevel: "standard",
        weeklyHours: "",
        carePlan: "",
        specialRequirements: "",
        riskAssessment: "",
        genderPreference: "",
        status: "active",
        startDate: "",
        endDate: "",
        localAuthority: "",
    });

    function update(field: string, value: string) {
        setForm((prev) => ({ ...prev, [field]: value }));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setError("");

        try {
            const res = await fetch("/api/clients", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            if (!res.ok) throw new Error("Failed to create client");
            router.push("/admin/clients");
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
                            <Heart className="h-4 w-4" />
                            Client Management
                        </div>
                        <h1 className="font-display text-4xl sm:text-5xl font-bold">
                            Add New{" "}
                            <span className="bg-gradient-to-r from-zenith-300 via-care-400 to-gold-300 bg-clip-text text-transparent">
                                Client
                            </span>
                        </h1>
                        <p className="mt-4 text-lg text-navy-200">
                            Register a new care client with their details and care requirements.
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
                        href="/admin/clients"
                        className="inline-flex items-center gap-2 text-sm font-medium text-navy-500 hover:text-zenith-600 transition-colors mb-8"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Back to Clients
                    </Link>

                    {error && (
                        <div className="mb-6 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-10">
                        {/* Personal Details */}
                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="rounded-2xl border border-zenith-100 p-6"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-zenith-500 to-zenith-600 text-white flex items-center justify-center">
                                    <User className="h-5 w-5" />
                                </div>
                                <h2 className="font-display text-xl font-bold text-navy-900">Personal Details</h2>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-5">
                                <div>
                                    <label className={labelClass}>First Name *</label>
                                    <input type="text" required value={form.firstName} onChange={(e) => update("firstName", e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>Last Name *</label>
                                    <input type="text" required value={form.lastName} onChange={(e) => update("lastName", e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>Date of Birth</label>
                                    <input type="date" value={form.dateOfBirth} onChange={(e) => update("dateOfBirth", e.target.value)} className={inputClass} />
                                </div>
                            </div>
                        </motion.div>

                        {/* Contact Details */}
                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.08 }}
                            className="rounded-2xl border border-zenith-100 p-6"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-care-500 to-care-600 text-white flex items-center justify-center">
                                    <Phone className="h-5 w-5" />
                                </div>
                                <h2 className="font-display text-xl font-bold text-navy-900">Contact Details</h2>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-5">
                                <div>
                                    <label className={labelClass}>Phone</label>
                                    <input type="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>Email</label>
                                    <input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} className={inputClass} />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className={labelClass}>Address *</label>
                                    <input type="text" required value={form.address} onChange={(e) => update("address", e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>City</label>
                                    <input type="text" value={form.city} onChange={(e) => update("city", e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>Postcode *</label>
                                    <input type="text" required value={form.postcode} onChange={(e) => update("postcode", e.target.value)} className={inputClass} />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className={labelClass}>Emergency Contact</label>
                                    <input type="text" placeholder="Name, relationship, phone" value={form.emergencyContact} onChange={(e) => update("emergencyContact", e.target.value)} className={inputClass} />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className={labelClass}>GP Details</label>
                                    <input type="text" placeholder="GP name, surgery, phone" value={form.gpDetails} onChange={(e) => update("gpDetails", e.target.value)} className={inputClass} />
                                </div>
                            </div>
                        </motion.div>

                        {/* Care Needs */}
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
                                <h2 className="font-display text-xl font-bold text-navy-900">Care Needs</h2>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-5">
                                <div>
                                    <label className={labelClass}>Care Type *</label>
                                    <select required value={form.careType} onChange={(e) => update("careType", e.target.value)} className={inputClass}>
                                        {CARE_TYPES.map((ct) => (
                                            <option key={ct.value} value={ct.value}>{ct.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>Care Level</label>
                                    <select value={form.careLevel} onChange={(e) => update("careLevel", e.target.value)} className={inputClass}>
                                        {CARE_LEVELS.map((cl) => (
                                            <option key={cl.value} value={cl.value}>{cl.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>Weekly Hours</label>
                                    <input type="number" step="0.5" min="0" value={form.weeklyHours} onChange={(e) => update("weeklyHours", e.target.value)} className={inputClass} />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className={labelClass}>Care Plan Summary</label>
                                    <textarea rows={3} value={form.carePlan} onChange={(e) => update("carePlan", e.target.value)} className={inputClass} />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className={labelClass}>Special Requirements</label>
                                    <textarea rows={2} placeholder="Allergies, mobility, communication needs..." value={form.specialRequirements} onChange={(e) => update("specialRequirements", e.target.value)} className={inputClass} />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className={labelClass}>Risk Assessment</label>
                                    <textarea rows={2} value={form.riskAssessment} onChange={(e) => update("riskAssessment", e.target.value)} className={inputClass} />
                                </div>
                            </div>
                        </motion.div>

                        {/* Preferences */}
                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.24 }}
                            className="rounded-2xl border border-zenith-100 p-6"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-gold-400 to-sunset-500 text-white flex items-center justify-center">
                                    <Settings className="h-5 w-5" />
                                </div>
                                <h2 className="font-display text-xl font-bold text-navy-900">Preferences</h2>
                            </div>
                            <div className="grid sm:grid-cols-2 gap-5">
                                <div>
                                    <label className={labelClass}>Gender Preference</label>
                                    <select value={form.genderPreference} onChange={(e) => update("genderPreference", e.target.value)} className={inputClass}>
                                        {GENDER_PREFS.map((gp) => (
                                            <option key={gp.value} value={gp.value}>{gp.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>Local Authority</label>
                                    <input type="text" value={form.localAuthority} onChange={(e) => update("localAuthority", e.target.value)} className={inputClass} />
                                </div>
                            </div>
                        </motion.div>

                        {/* Status */}
                        <motion.div
                            initial={{ opacity: 0, y: 24 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.32 }}
                            className="rounded-2xl border border-zenith-100 p-6"
                        >
                            <div className="flex items-center gap-3 mb-6">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-green-500 to-green-600 text-white flex items-center justify-center">
                                    <Activity className="h-5 w-5" />
                                </div>
                                <h2 className="font-display text-xl font-bold text-navy-900">Status</h2>
                            </div>
                            <div className="grid sm:grid-cols-3 gap-5">
                                <div>
                                    <label className={labelClass}>Status</label>
                                    <select value={form.status} onChange={(e) => update("status", e.target.value)} className={inputClass}>
                                        {STATUSES.map((s) => (
                                            <option key={s.value} value={s.value}>{s.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className={labelClass}>Start Date</label>
                                    <input type="date" value={form.startDate} onChange={(e) => update("startDate", e.target.value)} className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}>End Date</label>
                                    <input type="date" value={form.endDate} onChange={(e) => update("endDate", e.target.value)} className={inputClass} />
                                </div>
                            </div>
                        </motion.div>

                        {/* Submit */}
                        <div className="flex items-center justify-end gap-4">
                            <Link
                                href="/admin/clients"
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
                                {saving ? "Saving..." : "Save Client"}
                            </button>
                        </div>
                    </form>
                </div>
            </section>
        </>
    );
}
