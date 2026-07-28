"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search, Inbox, MailOpen, CheckCircle2,
    ArrowLeft, User, Mail, Phone, Clock, Tag, Loader2, Video, Home, Calendar, MapPin, AlertCircle
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { csrfFetch } from "@/lib/client-csrf";

interface EnqMsg {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string | null;
    type: string;
    message: string;
    status: string;
    createdAt: string;
    assessmentType?: string | null;
    recipient?: string | null;
    urgency?: string | null;
    postcode?: string | null;
    preferredDate?: string | null;
    teamsLink?: string | null;
}

export function MessagesClient() {
    const router = useRouter();
    const [messages, setMessages] = useState<EnqMsg[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [filter, setFilter] = useState("all"); // 'all', 'new', 'read', 'replied'
    const [categoryTab, setCategoryTab] = useState<"all" | "assessments" | "enquiries">("all");
    const [selectedMsgId, setSelectedMsgId] = useState<string | null>(null);

    useEffect(() => {
        fetchMessages();
    }, []);

    const fetchMessages = async () => {
        setLoading(true);
        try {
            const res = await fetch("/api/admin/messages");
            const data = await res.json();
            setMessages(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id: string, status: string) => {
        try {
            const res = await csrfFetch(`/api/admin/messages/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                setMessages(prev => prev.map(m => m.id === id ? { ...m, status } : m));
                router.refresh();
            }
        } catch (error) {
            console.error(error);
        }
    };

    const filteredMessages = messages.filter(m => {
        const matchesSearch = (m.firstName + " " + m.lastName + " " + m.email + " " + m.message + " " + (m.postcode || ""))
            .toLowerCase().includes(searchQuery.toLowerCase());
        const matchesFilter = filter === "all" || m.status === filter;
        
        let matchesCategory = true;
        if (categoryTab === "assessments") {
            matchesCategory = m.type.toLowerCase().includes("assessment");
        } else if (categoryTab === "enquiries") {
            matchesCategory = !m.type.toLowerCase().includes("assessment");
        }

        return matchesSearch && matchesFilter && matchesCategory;
    });

    const selectedMsg = messages.find(m => m.id === selectedMsgId);
    const assessmentCount = messages.filter(m => m.type.toLowerCase().includes("assessment")).length;
    const enquiryCount = messages.filter(m => !m.type.toLowerCase().includes("assessment")).length;

    if (loading && messages.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-CareBusiness-50">
                <Loader2 className="h-8 w-8 animate-spin text-CareBusiness-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-navy-50 flex flex-col">
            {/* Header */}
            <header className="bg-white border-b border-navy-100 sticky top-0 z-20">
                <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href="/admin" className="p-2 -ml-2 text-navy-400 hover:text-navy-900 hover:bg-navy-50 rounded-lg transition">
                                <ArrowLeft className="h-5 w-5" />
                            </Link>
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center">
                                    <Inbox className="h-5 w-5" />
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold text-navy-900">Message & Assessment Inbox</h1>
                                    <p className="text-xs text-navy-500">
                                        {messages.filter(m => m.status === 'new').length} unread • {assessmentCount} care assessments
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-site w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex gap-8">
                {/* Master View (List) */}
                <div className={`w-full lg:w-1/3 flex flex-col bg-white rounded-2xl border border-navy-100 shadow-sm overflow-hidden ${selectedMsg ? 'hidden lg:flex' : 'flex'}`}>
                    
                    {/* Category Selector Tabs */}
                    <div className="p-3 border-b border-navy-100 bg-navy-50/70 flex gap-2">
                        <button
                            onClick={() => setCategoryTab("all")}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${categoryTab === "all" ? "bg-white text-navy-900 shadow-sm border border-navy-200" : "text-navy-500 hover:text-navy-900"}`}
                        >
                            All ({messages.length})
                        </button>
                        <button
                            onClick={() => setCategoryTab("assessments")}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${categoryTab === "assessments" ? "bg-white text-blue-700 shadow-sm border border-blue-200" : "text-navy-500 hover:text-navy-900"}`}
                        >
                            <Calendar className="h-3.5 w-3.5 text-blue-600" />
                            Assessments ({assessmentCount})
                        </button>
                        <button
                            onClick={() => setCategoryTab("enquiries")}
                            className={`flex-1 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${categoryTab === "enquiries" ? "bg-white text-navy-900 shadow-sm border border-navy-200" : "text-navy-500 hover:text-navy-900"}`}
                        >
                            Enquiries ({enquiryCount})
                        </button>
                    </div>

                    {/* Toolbar */}
                    <div className="p-4 border-b border-navy-100 space-y-4 bg-white">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-400" />
                            <input
                                type="text"
                                placeholder="Search by name, email, postcode..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 bg-white rounded-lg border border-navy-200 text-sm focus:ring-2 focus:ring-CareBusiness-500/20 focus:border-CareBusiness-500 outline-none transition"
                            />
                        </div>
                        <div className="flex gap-2 relative z-10">
                            {['all', 'new', 'read', 'replied'].map(f => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition ${filter === f ? 'bg-navy-900 text-white shadow-sm' : 'bg-white border border-navy-200 text-navy-600 hover:bg-navy-50'}`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* List */}
                    <div className="flex-1 overflow-y-auto min-h-[500px]">
                        <AnimatePresence>
                            {filteredMessages.length === 0 ? (
                                <div className="p-8 text-center text-navy-400">
                                    <Inbox className="h-8 w-8 mx-auto mb-3 opacity-50" />
                                    <p className="text-sm">No items found in this section.</p>
                                </div>
                            ) : (
                                filteredMessages.map((msg, i) => {
                                    const isAssessment = msg.type.toLowerCase().includes("assessment");
                                    return (
                                        <motion.div
                                            key={msg.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: i * 0.05 }}
                                            onClick={() => {
                                                setSelectedMsgId(msg.id);
                                                if (msg.status === "new") {
                                                    updateStatus(msg.id, "read");
                                                }
                                            }}
                                            className={`p-4 border-b border-navy-100 cursor-pointer transition relative group ${selectedMsgId === msg.id ? 'bg-CareBusiness-50' : 'hover:bg-navy-50/50'}`}
                                        >
                                            {msg.status === "new" && (
                                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-CareBusiness-500" />
                                            )}
                                            <div className="flex justify-between items-start mb-1">
                                                <h3 className={`font-semibold truncate pr-2 ${msg.status === 'new' ? 'text-navy-900' : 'text-navy-700'}`}>
                                                    {msg.firstName} {msg.lastName}
                                                </h3>
                                                <span className="text-[11px] text-navy-400 whitespace-nowrap">
                                                    {new Date(msg.createdAt).toLocaleDateString("en-GB", { month: "short", day: "numeric" })}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isAssessment ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'}`}>
                                                    {msg.type}
                                                </span>
                                                {msg.assessmentType === "VIRTUAL_TEAMS" && (
                                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 flex items-center gap-1">
                                                        <Video className="h-3 w-3" /> Teams
                                                    </span>
                                                )}
                                                {msg.assessmentType === "IN_PERSON_HOME" && (
                                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 flex items-center gap-1">
                                                        <Home className="h-3 w-3" /> Home Visit
                                                    </span>
                                                )}
                                            </div>

                                            <p className="text-xs text-navy-500 line-clamp-2">
                                                {msg.message}
                                            </p>
                                        </motion.div>
                                    );
                                })
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Detail View */}
                <div className={`w-full lg:w-2/3 bg-white rounded-2xl border border-navy-100 shadow-sm overflow-hidden flex flex-col ${!selectedMsg ? 'hidden lg:flex' : 'flex'}`}>
                    {selectedMsg ? (
                        <>
                            {/* Detail Toolbar */}
                            <div className="px-6 py-4 border-b border-navy-100 flex items-center justify-between bg-navy-50/30">
                                <div className="flex items-center gap-3">
                                    <button 
                                        onClick={() => setSelectedMsgId(null)}
                                        className="lg:hidden p-2 -ml-2 text-navy-500 hover:bg-navy-100 rounded-md"
                                    >
                                        <ArrowLeft className="h-4 w-4" />
                                    </button>
                                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-white border border-navy-200">
                                        <div className={`h-1.5 w-1.5 rounded-full ${selectedMsg.status === 'new' ? 'bg-CareBusiness-500 animate-pulse' : selectedMsg.status === 'replied' ? 'bg-green-500' : 'bg-navy-300'}`} />
                                        {selectedMsg.status}
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {selectedMsg.status !== 'replied' && (
                                        <button 
                                            onClick={() => updateStatus(selectedMsg.id, "replied")}
                                            className="px-3 py-1.5 text-xs font-semibold text-green-700 bg-green-50 hover:bg-green-100 rounded-md transition flex items-center gap-1.5"
                                        >
                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                            Mark Replied
                                        </button>
                                    )}
                                    {selectedMsg.status === 'replied' && (
                                        <button 
                                            onClick={() => updateStatus(selectedMsg.id, "read")}
                                            className="px-3 py-1.5 text-xs font-semibold text-navy-600 bg-white border border-navy-200 hover:bg-navy-50 rounded-md transition flex items-center gap-1.5"
                                        >
                                            <MailOpen className="h-3.5 w-3.5" />
                                            Mark Read
                                        </button>
                                    )}
                                </div>
                            </div>
                            
                            {/* Message Content */}
                            <div className="p-8 overflow-y-auto flex-1">
                                <h2 className="text-2xl font-bold text-navy-900 mb-6 flex items-center gap-3">
                                    <Tag className="h-5 w-5 text-CareBusiness-500" />
                                    {selectedMsg.type}
                                </h2>

                                {/* Care Assessment Specific Card */}
                                {selectedMsg.type.toLowerCase().includes("assessment") && (
                                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50/40 rounded-2xl p-6 mb-8 border border-blue-100 space-y-4">
                                        <h3 className="text-sm font-bold text-blue-900 uppercase tracking-wider flex items-center gap-2">
                                            <Calendar className="h-4 w-4 text-blue-600" />
                                            Care Assessment Details
                                        </h3>
                                        <div className="grid sm:grid-cols-2 gap-4 text-xs">
                                            <div>
                                                <p className="text-blue-600 font-semibold">Assessment Mode</p>
                                                <p className="text-navy-900 font-bold text-sm">
                                                    {selectedMsg.assessmentType === "VIRTUAL_TEAMS" ? "Virtual Video Consultation (Microsoft Teams)" : selectedMsg.assessmentType === "IN_PERSON_HOME" ? "In-Person Home Visit" : selectedMsg.type}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-blue-600 font-semibold">Care Recipient</p>
                                                <p className="text-navy-900 font-bold text-sm">{selectedMsg.recipient || "N/A"}</p>
                                            </div>
                                            <div>
                                                <p className="text-blue-600 font-semibold">Urgency Level</p>
                                                <p className="text-amber-700 font-bold text-sm">{selectedMsg.urgency || "N/A"}</p>
                                            </div>
                                            <div>
                                                <p className="text-blue-600 font-semibold">Location / Postcode</p>
                                                <p className="text-navy-900 font-bold text-sm">{selectedMsg.postcode || "N/A"}</p>
                                            </div>
                                            {selectedMsg.preferredDate && (
                                                <div className="sm:col-span-2">
                                                    <p className="text-blue-600 font-semibold">Requested Date & Time</p>
                                                    <p className="text-navy-900 font-bold text-sm">
                                                        {new Date(selectedMsg.preferredDate).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        {selectedMsg.teamsLink && (
                                            <div className="pt-3 border-t border-blue-200/60">
                                                <a
                                                    href={selectedMsg.teamsLink}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="btn-shimmer inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 transition"
                                                >
                                                    <Video className="h-4 w-4" />
                                                    Join Microsoft Teams Call Now
                                                </a>
                                            </div>
                                        )}
                                    </div>
                                )}
                                
                                <div className="bg-navy-50 rounded-xl p-5 mb-8 flex flex-wrap gap-x-8 gap-y-4 border border-navy-100">
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center text-navy-400 shadow-sm border border-navy-100 shrink-0">
                                            <User className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-navy-500 font-medium">Sender</p>
                                            <p className="text-sm font-bold text-navy-900">{selectedMsg.firstName} {selectedMsg.lastName}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center text-navy-400 shadow-sm border border-navy-100 shrink-0">
                                            <Mail className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-navy-500 font-medium">Email Address</p>
                                            <a href={`mailto:${selectedMsg.email}`} className="text-sm font-semibold text-CareBusiness-600 hover:underline">{selectedMsg.email}</a>
                                        </div>
                                    </div>
                                    {selectedMsg.phone && (
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center text-navy-400 shadow-sm border border-navy-100 shrink-0">
                                                <Phone className="h-4 w-4" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-navy-500 font-medium">Phone Number</p>
                                                <a href={`tel:${selectedMsg.phone}`} className="text-sm font-semibold text-navy-900">{selectedMsg.phone}</a>
                                            </div>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-3">
                                        <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center text-navy-400 shadow-sm border border-navy-100 shrink-0">
                                            <Clock className="h-4 w-4" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-navy-500 font-medium">Received Date</p>
                                            <p className="text-sm font-semibold text-navy-900">
                                                {new Date(selectedMsg.createdAt).toLocaleString("en-GB", { 
                                                    weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute:"2-digit"
                                                })}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="prose prose-sm xl:prose-base max-w-none text-navy-800">
                                    <h4 className="text-sm font-bold text-navy-900 mb-2">Message / Care Notes:</h4>
                                    {selectedMsg.message.split('\n').map((paragraph, idx) => (
                                        <p key={idx}>{paragraph}</p>
                                    ))}
                                </div>
                            </div>
                            
                            {/* Reply Action Area */}
                            <div className="p-6 border-t border-navy-100 bg-navy-50/50">
                                <p className="text-sm text-navy-600 mb-4">To reply to this enquiry, click the button below to open your default email client with the sender's details pre-filled.</p>
                                <a 
                                    href={`mailto:${selectedMsg.email}?subject=Re: Care Business - ${selectedMsg.type}&body=Dear ${selectedMsg.firstName},%0D%0A%0D%0AThank you for contacting Care Business Group.%0D%0A%0D%0A`}
                                    onClick={() => updateStatus(selectedMsg.id, "replied")}
                                    className="btn-shimmer inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-6 py-3 font-semibold text-white shadow-md shadow-CareBusiness-500/25 hover:shadow-lg hover:shadow-CareBusiness-500/30 transition-all hover:-translate-y-0.5"
                                >
                                    <Mail className="h-4 w-4" />
                                    Draft Reply via Email
                                </a>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-navy-50/30">
                            <div className="h-20 w-20 rounded-full bg-white flex items-center justify-center border border-navy-100 mb-4 shadow-sm">
                                <Inbox className="h-10 w-10 text-navy-300" />
                            </div>
                            <h3 className="text-xl font-bold text-navy-900">No item selected</h3>
                            <p className="text-navy-500 mt-2 max-w-xs">Select a message or care assessment request from the left list to view details.</p>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
