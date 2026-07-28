"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Users, Search, ArrowLeft, Shield, Eye } from "lucide-react";

export default function StaffDirectoryPage() {
    const router = useRouter();
    const [staff, setStaff] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const fetchStaff = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (search) params.append("search", search);
            if (statusFilter) params.append("status", statusFilter);
            
            const res = await fetch(`/api/staff?${params.toString()}`);
            if (!res.ok) throw new Error("Failed to fetch staff");
            const data = await res.json();
            setStaff(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const [csrfToken, setCsrfToken] = useState("");

    useEffect(() => {
        fetch("/api/auth/csrf")
            .then((res) => res.json())
            .then((data) => setCsrfToken(data.csrfToken || ""))
            .catch(() => setCsrfToken(""));
    }, []);

    const handleQuickStatusChange = async (staffId: string, newStatus: string) => {
        setUpdatingId(staffId);
        try {
            const res = await fetch(`/api/staff/${staffId}`, {
                method: "PATCH",
                headers: { 
                    "Content-Type": "application/json",
                    ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
                },
                body: JSON.stringify({ status: newStatus }),
            });
            if (!res.ok) throw new Error("Failed to update status");
            fetchStaff();
        } catch (err: any) {
            alert("Error: " + err.message);
        } finally {
            setUpdatingId(null);
        }
    };

    useEffect(() => {
        const debounce = setTimeout(() => {
            fetchStaff();
        }, 300);
        return () => clearTimeout(debounce);
    }, [search, statusFilter]);

    return (
        <div className="min-h-screen bg-gray-50 p-6 sm:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Top Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <button
                            onClick={() => router.push("/admin")}
                            className="text-xs font-semibold text-gray-500 hover:text-gray-900 flex items-center gap-1.5 mb-2"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
                        </button>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2.5">
                            <Users className="w-8 h-8 text-blue-600" />
                            Care Staff HR Directory
                        </h1>
                        <p className="text-xs text-gray-500 mt-1">
                            Care employees converted from recruitment applications, onboarding records, and compliance profiles.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Link
                            href="/admin/users"
                            className="bg-white border border-gray-200 text-purple-700 hover:bg-purple-50 font-bold text-xs px-4 py-2.5 rounded-xl shadow-2xs flex items-center gap-2 transition"
                        >
                            <Shield className="w-4 h-4 text-purple-600" /> Manage Admin Portal Accounts
                        </Link>
                    </div>
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input 
                            type="text" 
                            placeholder="Search by staff name, email, role, or ID (ZAC-XXXX)..." 
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full bg-white rounded-xl border border-gray-200 pl-10 pr-4 py-2.5 text-xs text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none shadow-2xs"
                        />
                    </div>
                    <select 
                        value={statusFilter} 
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="bg-white rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-bold text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none shadow-2xs cursor-pointer"
                    >
                        <option value="">All Employment Statuses</option>
                        <option value="ONBOARDING">🔵 Onboarding</option>
                        <option value="ACTIVE">🟢 Active</option>
                        <option value="SUSPENDED">🟡 Suspended</option>
                        <option value="TERMINATED">🔴 Terminated</option>
                        <option value="RESIGNED">⚪ Resigned</option>
                    </select>
                </div>

                {/* Table */}
                <div className="bg-white rounded-2xl shadow-xs border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-3.5">Staff ID</th>
                                    <th className="px-6 py-3.5">Employee Name & Email</th>
                                    <th className="px-6 py-3.5">Role</th>
                                    <th className="px-6 py-3.5">Status & Quick Toggle</th>
                                    <th className="px-6 py-3.5">Start Date</th>
                                    <th className="px-6 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-xs">
                                {loading ? (
                                    <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-400">Loading care staff records...</td></tr>
                                ) : staff.length === 0 ? (
                                    <tr><td colSpan={6} className="px-6 py-10 text-center text-gray-400">No care staff records found.</td></tr>
                                ) : staff.map((s) => (
                                    <tr key={s.id} className="hover:bg-gray-50 transition">
                                        <td className="px-6 py-4 font-bold text-gray-900">{s.staffNumber}</td>
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-900">{s.firstName} {s.lastName}</div>
                                            <div className="text-gray-500 text-2xs">{s.email}</div>
                                        </td>
                                        <td className="px-6 py-4 font-semibold text-gray-700">{s.role}</td>
                                        <td className="px-6 py-4">
                                            <select
                                                value={s.status}
                                                disabled={updatingId === s.id}
                                                onChange={(e) => handleQuickStatusChange(s.id, e.target.value)}
                                                className={`rounded-lg border px-2.5 py-1 text-2xs font-bold cursor-pointer outline-none ${
                                                    s.status === 'ACTIVE' ? 'bg-green-50 border-green-200 text-green-800' :
                                                    s.status === 'ONBOARDING' ? 'bg-blue-50 border-blue-200 text-blue-800' :
                                                    s.status === 'SUSPENDED' ? 'bg-amber-50 border-amber-200 text-amber-800' :
                                                    s.status === 'TERMINATED' ? 'bg-red-50 border-red-200 text-red-800' :
                                                    'bg-gray-50 border-gray-200 text-gray-800'
                                                }`}
                                            >
                                                <option value="ONBOARDING">🔵 ONBOARDING</option>
                                                <option value="ACTIVE">🟢 ACTIVE</option>
                                                <option value="SUSPENDED">🟡 SUSPENDED</option>
                                                <option value="TERMINATED">🔴 TERMINATED</option>
                                                <option value="RESIGNED">⚪ RESIGNED</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 font-medium">
                                            {s.startDate ? format(new Date(s.startDate), 'dd MMM yyyy') : 'Pending'}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Link 
                                                href={`/admin/staff/${s.id}`} 
                                                className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-bold hover:underline"
                                            >
                                                <Eye className="w-3.5 h-3.5" /> View Profile
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
}
