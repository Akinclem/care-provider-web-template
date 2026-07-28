"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UserCheck, UserX, Shield, Plus, Search, Loader2, ArrowLeft, KeyRound } from "lucide-react";
import { motion } from "framer-motion";

interface AdminUser {
    id: string;
    name: string;
    email: string;
    role: string;
    active: boolean;
    lastLoginAt?: string;
    createdAt: string;
}

export default function AdminUsersPage() {
    const router = useRouter();
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        role: "CARE_COORDINATOR",
    });

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/admin/staff");
            if (!res.ok) throw new Error("Failed to fetch admin users");
            const data = await res.json();
            setUsers(data.staff || []);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreating(true);
        setError(null);
        try {
            const res = await fetch("/api/admin/staff", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to create admin user");

            setShowCreateModal(false);
            setForm({ name: "", email: "", password: "", role: "CARE_COORDINATOR" });
            fetchUsers();
        } catch (err: any) {
            setError(err.message);
        } finally {
            setCreating(false);
        }
    };

    const toggleActive = async (userId: string, currentActive: boolean) => {
        try {
            const res = await fetch(`/api/admin/staff/${userId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ active: !currentActive }),
            });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Failed to update account status");
            }
            fetchUsers();
        } catch (err: any) {
            alert(err.message);
        }
    };

    const filtered = users.filter((u) =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        u.role.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-gray-50 p-6 sm:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <button
                            onClick={() => router.push("/admin")}
                            className="text-xs font-semibold text-gray-500 hover:text-gray-900 flex items-center gap-1.5 mb-2"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
                        </button>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2.5">
                            <Shield className="w-8 h-8 text-purple-600" />
                            Admin System Accounts
                        </h1>
                        <p className="text-xs text-gray-500 mt-1">
                            Manage portal credentials, system access roles, and active logins for administrative staff.
                        </p>
                    </div>

                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md flex items-center gap-2 transition"
                    >
                        <Plus className="w-4 h-4" /> Create Admin Account
                    </button>
                </div>

                {/* Filter & Search */}
                <div className="bg-white rounded-2xl p-4 shadow-xs border border-gray-200 flex items-center gap-3">
                    <Search className="w-4 h-4 text-gray-400 shrink-0" />
                    <input
                        type="text"
                        placeholder="Search admin user by name, email, or role..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-transparent text-xs text-gray-900 outline-none placeholder-gray-400"
                    />
                </div>

                {/* Table */}
                <div className="bg-white rounded-2xl shadow-xs border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                <tr>
                                    <th className="px-6 py-3.5">Name & Email</th>
                                    <th className="px-6 py-3.5">System Role</th>
                                    <th className="px-6 py-3.5">Status</th>
                                    <th className="px-6 py-3.5">Last Login</th>
                                    <th className="px-6 py-3.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-xs">
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-10 text-center text-gray-400">
                                            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                                            Loading admin accounts...
                                        </td>
                                    </tr>
                                ) : filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-10 text-center text-gray-400">
                                            No admin user accounts found.
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map((u) => (
                                        <tr key={u.id} className="hover:bg-gray-50 transition">
                                            <td className="px-6 py-4">
                                                <p className="font-bold text-gray-900">{u.name}</p>
                                                <p className="text-gray-500">{u.email}</p>
                                            </td>
                                            <td className="px-6 py-4 font-semibold text-gray-700">
                                                <span className="bg-purple-50 text-purple-800 px-2.5 py-1 rounded-md border border-purple-100 text-2xs">
                                                    {u.role.replace(/_/g, " ")}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-2xs font-bold ${
                                                    u.active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                                                }`}>
                                                    {u.active ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
                                                    {u.active ? "Active Login" : "Disabled"}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-500">
                                                {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString("en-GB") : "Never"}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => toggleActive(u.id, u.active)}
                                                    className={`text-2xs font-bold px-3 py-1.5 rounded-lg border transition ${
                                                        u.active
                                                            ? "border-red-200 text-red-600 hover:bg-red-50"
                                                            : "border-green-200 text-green-600 hover:bg-green-50"
                                                    }`}
                                                >
                                                    {u.active ? "Disable Access" : "Enable Access"}
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>

            {/* Create Admin User Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                            <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                                <KeyRound className="w-5 h-5 text-purple-600" />
                                Create Admin Account
                            </h3>
                            <button onClick={() => setShowCreateModal(false)} className="text-gray-400 hover:text-gray-600 text-lg font-bold">×</button>
                        </div>

                        {error && (
                            <div className="bg-red-50 text-red-700 text-xs p-3 rounded-xl border border-red-200">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleCreate} className="space-y-4 text-xs">
                            <div>
                                <label className="block font-semibold text-gray-700 mb-1">Full Name</label>
                                <input
                                    type="text"
                                    required
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs focus:ring-2 focus:ring-purple-500 outline-none"
                                    placeholder="e.g. Sarah Jenkins"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-gray-700 mb-1">Email Address</label>
                                <input
                                    type="email"
                                    required
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs focus:ring-2 focus:ring-purple-500 outline-none"
                                    placeholder="sarah@carebusiness.com"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-gray-700 mb-1">Password</label>
                                <input
                                    type="password"
                                    required
                                    minLength={10}
                                    value={form.password}
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs focus:ring-2 focus:ring-purple-500 outline-none"
                                    placeholder="At least 10 characters"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-gray-700 mb-1">System Role</label>
                                <select
                                    value={form.role}
                                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs focus:ring-2 focus:ring-purple-500 outline-none"
                                >
                                    <option value="SUPER_ADMIN">SUPER_ADMIN (Full Admin Access)</option>
                                    <option value="SERVICE_MANAGER">SERVICE_MANAGER</option>
                                    <option value="DEPUTY_MANAGER">DEPUTY_MANAGER</option>
                                    <option value="CARE_COORDINATOR">CARE_COORDINATOR</option>
                                    <option value="QA_MANAGER">QA_MANAGER</option>
                                </select>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-xl font-bold hover:bg-gray-200 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="flex-1 bg-purple-600 text-white py-2.5 rounded-xl font-bold hover:bg-purple-700 transition disabled:opacity-50 flex items-center justify-center gap-1.5"
                                >
                                    {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create Account"}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
