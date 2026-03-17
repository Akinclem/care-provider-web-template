"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
    ArrowLeft, Search, Users, Loader2, Filter,
    ChevronDown, UserPlus, Heart, MapPin, Clock,
} from "lucide-react";
import { motion } from "framer-motion";

interface Client {
    id: string;
    firstName: string;
    lastName: string;
    careType: string;
    careLevel: string;
    status: string;
    weeklyHours: number;
    postcode: string;
    city: string;
    phone: string | null;
    createdAt: string;
    _count: { visits: number };
}

const CARE_TYPE_LABELS: Record<string, string> = {
    domiciliary: "Domiciliary",
    live_in: "Live-in Care",
    dementia: "Dementia Care",
    complex: "Complex Care",
    respite: "Respite",
    supported_living: "Supported Living",
};

const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
    active: { bg: "bg-green-100", text: "text-green-700" },
    assessment: { bg: "bg-blue-100", text: "text-blue-700" },
    paused: { bg: "bg-amber-100", text: "text-amber-700" },
    discharged: { bg: "bg-gray-100", text: "text-gray-700" },
};

export default function ClientsPage() {
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [careTypeFilter, setCareTypeFilter] = useState("all");

    useEffect(() => {
        fetchClients();
    }, []);

    async function fetchClients() {
        try {
            const res = await fetch("/api/clients");
            const data = await res.json();
            setClients(Array.isArray(data) ? data : []);
        } catch { /* ignore */ }
        finally { setLoading(false); }
    }

    const filtered = useMemo(() => {
        return clients.filter((c) => {
            const matchesSearch =
                !search ||
                `${c.firstName} ${c.lastName}`.toLowerCase().includes(search.toLowerCase()) ||
                c.postcode.toLowerCase().includes(search.toLowerCase());
            const matchesStatus = statusFilter === "all" || c.status === statusFilter;
            const matchesCareType = careTypeFilter === "all" || c.careType === careTypeFilter;
            return matchesSearch && matchesStatus && matchesCareType;
        });
    }, [clients, search, statusFilter, careTypeFilter]);

    const statusCounts = useMemo(() => {
        const counts: Record<string, number> = { all: clients.length };
        clients.forEach((c) => {
            counts[c.status] = (counts[c.status] || 0) + 1;
        });
        return counts;
    }, [clients]);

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
                                Care{" "}
                                <span className="bg-gradient-to-r from-zenith-300 via-care-400 to-gold-300 bg-clip-text text-transparent">
                                    Clients
                                </span>
                            </h1>
                            <p className="mt-4 text-lg text-navy-200">
                                Manage client records, care plans, and visit schedules.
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
                                href="/admin/clients/new"
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-care-500 to-care-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-care-600 hover:to-care-700 transition-all shadow-lg"
                            >
                                <UserPlus className="h-4 w-4" />
                                Add New Client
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
                            { label: "Total Clients", value: statusCounts.all || 0, gradient: "from-zenith-500 to-zenith-600", icon: Users },
                            { label: "Active", value: statusCounts.active || 0, gradient: "from-green-500 to-green-600", icon: Heart },
                            { label: "Assessment", value: statusCounts.assessment || 0, gradient: "from-blue-500 to-blue-600", icon: Clock },
                            { label: "Paused", value: statusCounts.paused || 0, gradient: "from-amber-500 to-amber-600", icon: Filter },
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

                    {/* Filters */}
                    <div className="flex flex-col sm:flex-row gap-4 mb-8">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-navy-400" />
                            <input
                                type="text"
                                placeholder="Search by name or postcode..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-zenith-200 focus:border-zenith-500 focus:ring-2 focus:ring-zenith-200 transition-all text-sm"
                            />
                        </div>
                        <div className="relative">
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="appearance-none pl-4 pr-10 py-3 rounded-xl border border-zenith-200 focus:border-zenith-500 focus:ring-2 focus:ring-zenith-200 transition-all text-sm bg-white"
                            >
                                <option value="all">All Statuses</option>
                                <option value="active">Active</option>
                                <option value="assessment">Assessment</option>
                                <option value="paused">Paused</option>
                                <option value="discharged">Discharged</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400 pointer-events-none" />
                        </div>
                        <div className="relative">
                            <select
                                value={careTypeFilter}
                                onChange={(e) => setCareTypeFilter(e.target.value)}
                                className="appearance-none pl-4 pr-10 py-3 rounded-xl border border-zenith-200 focus:border-zenith-500 focus:ring-2 focus:ring-zenith-200 transition-all text-sm bg-white"
                            >
                                <option value="all">All Care Types</option>
                                {Object.entries(CARE_TYPE_LABELS).map(([k, v]) => (
                                    <option key={k} value={k}>{v}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400 pointer-events-none" />
                        </div>
                    </div>

                    {/* Client List */}
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-3">
                            <Loader2 className="h-8 w-8 animate-spin text-zenith-500" />
                            <p className="text-navy-400 text-sm">Loading clients...</p>
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="text-center py-20">
                            <Users className="h-12 w-12 text-navy-200 mx-auto mb-4" />
                            <p className="text-navy-500 font-medium">No clients found</p>
                            <p className="text-navy-400 text-sm mt-1">Try adjusting your search or filters</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto rounded-2xl border border-zenith-100">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-zenith-100 bg-zenith-50/50">
                                        <th className="px-6 py-4 text-xs font-semibold text-navy-500 uppercase tracking-wider">Client</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-navy-500 uppercase tracking-wider">Care Type</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-navy-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-navy-500 uppercase tracking-wider">Weekly Hours</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-navy-500 uppercase tracking-wider">Postcode</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-navy-500 uppercase tracking-wider">Visits</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zenith-50">
                                    {filtered.map((client, i) => {
                                        const st = STATUS_STYLES[client.status] || STATUS_STYLES.active;
                                        return (
                                            <motion.tr
                                                key={client.id}
                                                initial={{ opacity: 0, y: 12 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ duration: 0.3, delay: i * 0.03 }}
                                                className="hover:bg-zenith-50/50 transition-colors"
                                            >
                                                <td className="px-6 py-4">
                                                    <Link href={`/admin/clients/${client.id}`} className="group">
                                                        <p className="font-semibold text-navy-900 group-hover:text-zenith-600 transition-colors">
                                                            {client.firstName} {client.lastName}
                                                        </p>
                                                        {client.phone && (
                                                            <p className="text-xs text-navy-400 mt-0.5">{client.phone}</p>
                                                        )}
                                                    </Link>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-navy-700">
                                                        {CARE_TYPE_LABELS[client.careType] || client.careType}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${st.bg} ${st.text}`}>
                                                        {client.status.charAt(0).toUpperCase() + client.status.slice(1)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-navy-700">{client.weeklyHours}h</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-1 text-sm text-navy-700">
                                                        <MapPin className="h-3.5 w-3.5 text-navy-400" />
                                                        {client.postcode}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm font-medium text-navy-700">
                                                        {client._count.visits}
                                                    </span>
                                                </td>
                                            </motion.tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>
        </>
    );
}
