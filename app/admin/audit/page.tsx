"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Users, Filter, ChevronLeft, ChevronRight, LayoutDashboard, Loader2, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

interface AuditLog {
    id: string;
    userName: string;
    userRole: string;
    action: string;
    entityType: string;
    entityId: string | null;
    ipAddress: string | null;
    createdAt: string;
}

interface Pagination {
    total: number;
    page: number;
    limit: number;
    pages: number;
}

export default function AuditLogPage() {
    const router = useRouter();
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);

    const [filterAction, setFilterAction] = useState("");
    const [filterEntity, setFilterEntity] = useState("");

    const fetchLogs = async (currentPage: number, action?: string, entity?: string) => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.set("page", currentPage.toString());
            params.set("limit", "15");
            if (action) params.set("action", action);
            if (entity) params.set("entityType", entity);

            const res = await fetch(`/api/admin/audit?${params.toString()}`);
            if (!res.ok) throw new Error("Failed to fetch logs");
            const data = await res.json();
            setLogs(data.logs);
            setPagination(data.pagination);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs(page, filterAction, filterEntity);
    }, [page, filterAction, filterEntity]);

    const formatRole = (role: string) => {
        return role.replace(/_/g, " ").replace(/\w\S*/g, (w) => (w.replace(/^\w/, (c) => c.toUpperCase())));
    };

    return (
        <div className="min-h-screen bg-CareBusiness-50/50 pb-12">
            <section className="bg-white border-b border-CareBusiness-200 sticky top-0 z-30 shadow-sm">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => router.push("/admin")}
                                className="h-10 w-10 rounded-xl bg-CareBusiness-50 text-navy-600 flex items-center justify-center hover:bg-CareBusiness-100 transition-colors"
                            >
                                <ArrowLeft className="h-5 w-5" />
                            </button>
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-slate-500 to-slate-600 text-white flex items-center justify-center shadow-md">
                                    <Users className="h-5 w-5" />
                                </div>
                                <div>
                                    <h1 className="font-display text-xl font-bold text-navy-900">
                                        Audit Log
                                    </h1>
                                    <p className="text-xs text-navy-500 font-medium tracking-wide">
                                        SYSTEM-WIDE ACTIVITY TRAIL
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
                {/* Filters */}
                <div className="mb-6 flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 flex gap-4">
                        <select 
                            value={filterAction} 
                            onChange={(e) => { setFilterAction(e.target.value); setPage(1); }}
                            className="rounded-xl border border-navy-200 px-4 py-2.5 text-sm text-navy-900 focus:border-CareBusiness-500 focus:ring-2 focus:ring-CareBusiness-500/20 outline-none"
                        >
                            <option value="">All Actions</option>
                            <option value="login">Login</option>
                            <option value="logout">Logout</option>
                            <option value="blog.publish">Blog Publish</option>
                            <option value="blog.create">Blog Create</option>
                            <option value="application.status_change">Application Status Change</option>
                            <option value="review.approve">Review Approve</option>
                        </select>
                        <select 
                            value={filterEntity} 
                            onChange={(e) => { setFilterEntity(e.target.value); setPage(1); }}
                            className="rounded-xl border border-navy-200 px-4 py-2.5 text-sm text-navy-900 focus:border-CareBusiness-500 focus:ring-2 focus:ring-CareBusiness-500/20 outline-none"
                        >
                            <option value="">All Entities</option>
                            <option value="AdminUser">Admin User</option>
                            <option value="BlogPost">Blog Post</option>
                            <option value="JobApplication">Job Application</option>
                            <option value="Review">Review</option>
                            <option value="Message">Message</option>
                        </select>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-xl border border-CareBusiness-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-CareBusiness-200">
                            <thead className="bg-CareBusiness-50/50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-navy-500 uppercase tracking-wider">
                                        Timestamp
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-navy-500 uppercase tracking-wider">
                                        User
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-navy-500 uppercase tracking-wider">
                                        Action
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-navy-500 uppercase tracking-wider">
                                        Entity
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-navy-500 uppercase tracking-wider">
                                        IP Address
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-CareBusiness-100 bg-white">
                                {loading && logs.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-navy-500">
                                            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                                            Loading logs...
                                        </td>
                                    </tr>
                                ) : logs.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-navy-500">
                                            No audit logs found matching criteria.
                                        </td>
                                    </tr>
                                ) : (
                                    logs.map((log) => (
                                        <tr key={log.id} className="hover:bg-CareBusiness-50/50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-navy-600">
                                                {format(new Date(log.createdAt), "MMM d, yyyy HH:mm:ss")}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-navy-900">{log.userName}</div>
                                                <div className="text-xs text-navy-500">{formatRole(log.userRole)}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-CareBusiness-100 text-CareBusiness-800">
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-navy-600">
                                                {log.entityType}
                                                {log.entityId && <span className="ml-1 text-xs text-navy-400">({log.entityId.slice(-6)})</span>}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-navy-400 font-mono text-xs">
                                                {log.ipAddress || "Unknown"}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {pagination && pagination.pages > 1 && (
                    <div className="mt-6 flex items-center justify-between">
                        <p className="text-sm text-navy-500">
                            Showing page <span className="font-semibold">{pagination.page}</span> of <span className="font-semibold">{pagination.pages}</span> (Total logs: {pagination.total})
                        </p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="flex items-center gap-1 rounded-lg border border-CareBusiness-200 px-3 py-1.5 text-sm font-medium text-navy-700 hover:bg-CareBusiness-50 disabled:opacity-50"
                            >
                                <ChevronLeft className="h-4 w-4" /> Prev
                            </button>
                            <button
                                onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
                                disabled={page === pagination.pages}
                                className="flex items-center gap-1 rounded-lg border border-CareBusiness-200 px-3 py-1.5 text-sm font-medium text-navy-700 hover:bg-CareBusiness-50 disabled:opacity-50"
                            >
                                Next <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
