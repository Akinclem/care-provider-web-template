"use client";

import { useState } from "react";

export default function PrivacyAdminPage() {
    const [searchEmail, setSearchEmail] = useState("");
    const [results, setResults] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSearch = async () => {
        if (!searchEmail) return;
        setLoading(true);
        setError("");
        setResults(null);
        
        try {
            const res = await fetch(`/api/privacy/dsar?email=${encodeURIComponent(searchEmail)}`);
            if (!res.ok) throw new Error("Failed to search data.");
            const data = await res.json();
            setResults(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleErasure = async () => {
        if (!searchEmail) return;
        if (!confirm(`Are you SURE you want to erase ALL data associated with ${searchEmail}? This action is irreversible.`)) return;

        setLoading(true);
        try {
            const res = await fetch(`/api/privacy/dsar`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: searchEmail })
            });
            if (!res.ok) throw new Error("Erasure failed.");
            alert("Erasure successful.");
            setResults(null);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const exportAsJson = () => {
        if (!results) return;
        const blob = new Blob([JSON.stringify(results, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `dsar_export_${searchEmail}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="p-6 max-w-5xl mx-auto">
            <h1 className="text-3xl font-semibold text-slate-800 mb-6">Privacy & DSAR Management</h1>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 mb-8">
                <h2 className="text-xl font-medium mb-4">Subject Access Request (SAR) Search</h2>
                <div className="flex gap-4">
                    <input 
                        type="email" 
                        placeholder="Enter email address..." 
                        value={searchEmail}
                        onChange={(e) => setSearchEmail(e.target.value)}
                        className="flex-1 px-4 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button 
                        onClick={handleSearch}
                        disabled={loading || !searchEmail}
                        className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                    >
                        Search Data
                    </button>
                </div>
                {error && <p className="text-red-600 mt-4">{error}</p>}
            </div>

            {results && (
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-medium">Found Data for {results.email}</h2>
                        <div className="flex gap-3">
                            <button 
                                onClick={exportAsJson}
                                className="px-4 py-2 border border-slate-300 rounded hover:bg-slate-50 text-slate-700"
                            >
                                Export JSON
                            </button>
                            <button 
                                onClick={handleErasure}
                                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                            >
                                Erase All Data
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="p-4 bg-slate-50 rounded text-center">
                            <p className="text-sm text-slate-500">Job Applications</p>
                            <p className="text-2xl font-bold">{results.applications?.length || 0}</p>
                        </div>
                        <div className="p-4 bg-slate-50 rounded text-center">
                            <p className="text-sm text-slate-500">Staff Records</p>
                            <p className="text-2xl font-bold">{results.staffRecords?.length || 0}</p>
                        </div>
                        <div className="p-4 bg-slate-50 rounded text-center">
                            <p className="text-sm text-slate-500">Contact Enquiries</p>
                            <p className="text-2xl font-bold">{results.contactEnquiries?.length || 0}</p>
                        </div>
                        <div className="p-4 bg-slate-50 rounded text-center">
                            <p className="text-sm text-slate-500">Chat Conversations</p>
                            <p className="text-2xl font-bold">{results.chats?.length || 0}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
