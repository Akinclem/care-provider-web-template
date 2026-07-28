"use client";

import { useState } from "react";
import { CheckCircle, XCircle, FileText, Calendar, Clock, ShieldCheck, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { SITE } from "@/lib/constants";

interface OfferProps {
    offer: {
        id: string;
        status: string;
        terms: any;
        issuedAt: string;
        candidateName: string;
    };
    token: string;
}

export default function OfferClient({ offer, token }: OfferProps) {
    const [status, setStatus] = useState(offer.status);
    const [submitting, setSubmitting] = useState(false);
    const [candidateNotes, setCandidateNotes] = useState("");
    const [error, setError] = useState<string | null>(null);

    const [signatureName, setSignatureName] = useState(offer.candidateName);
    const [agreedToTerms, setAgreedToTerms] = useState(false);

    // Format rate to ensure British Pound Sterling (£) currency
    const rawRate = offer.terms?.rate || "TBC";
    const formattedRate = rawRate.replace(/\$/g, "£");
    const displayRate = formattedRate.includes("£") ? formattedRate : `£${formattedRate}`;

    const handleResponse = async (action: "accept" | "decline") => {
        if (action === "accept") {
            if (!agreedToTerms) {
                setError("Please confirm your agreement to the conditional terms by checking the box below.");
                return;
            }
            if (!signatureName.trim()) {
                setError("Please enter your full legal name as your digital signature.");
                return;
            }
        }

        setSubmitting(true);
        setError(null);
        try {
            const res = await fetch(`/api/candidate/offer/${encodeURIComponent(token)}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action, candidateNotes, signatureName }),
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || `Failed to ${action} offer`);
            }

            setStatus(action === "accept" ? "ACCEPTED" : "DECLINED");
        } catch (err: any) {
            console.error("Offer response error:", err);
            setError(err.message || "An error occurred while processing your response.");
        } finally {
            setSubmitting(false);
        }
    };

    if (status === "ACCEPTED") {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-green-100 text-center">
                    <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-10 h-10" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Conditional Offer Accepted!</h1>
                    <p className="text-gray-600 mb-6 text-sm leading-relaxed">
                        Congratulations, <strong>{offer.candidateName}</strong>! We are thrilled to welcome you to <strong>{SITE.name}</strong>. Our Recruitment & Compliance team will contact you shortly to begin your PVG / DBS security checks and onboarding process.
                    </p>
                </motion.div>
            </div>
        );
    }

    if (status === "DECLINED") {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-gray-200 text-center">
                    <div className="w-20 h-20 bg-gray-100 text-gray-500 rounded-full flex items-center justify-center mx-auto mb-6">
                        <XCircle className="w-10 h-10" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Offer Declined</h1>
                    <p className="text-gray-600 mb-6 text-sm">
                        Thank you for letting us know, <strong>{offer.candidateName}</strong>. We appreciate your time and wish you every success in your future career.
                    </p>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto space-y-6">
                
                {/* Official Corporate Branding Header */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8 text-center space-y-3">
                    <div className="flex justify-center mb-1">
                        <img
                            src="/care_logo_transparent.png"
                            alt="Care Business Group Logo"
                            className="h-16 sm:h-20 w-auto object-contain"
                        />
                    </div>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-navy-900 tracking-tight">
                        Care Business Group LIMITED
                    </h1>
                    <p className="text-xs text-gray-500 font-medium max-w-xl mx-auto leading-relaxed">
                        {SITE.address}  •  Tel: {SITE.phoneDisplay}  •  Email: {SITE.email}
                    </p>
                    <div className="pt-2">
                        <span className="inline-block bg-blue-50 text-blue-800 text-xs font-bold px-4 py-1.5 rounded-full border border-blue-200 uppercase tracking-wider shadow-xs">
                            Conditional Offer of Employment
                        </span>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200 flex items-start gap-3 text-sm">
                        <XCircle className="w-5 h-5 mt-0.5 shrink-0" />
                        <p>{error}</p>
                    </div>
                )}

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    
                    {/* Salutation Banner */}
                    <div className="p-6 sm:p-8 bg-gradient-to-r from-blue-50/70 to-indigo-50/50 border-b border-gray-100">
                        <h2 className="text-lg font-bold text-gray-900">Dear {offer.candidateName},</h2>
                        <p className="text-gray-700 mt-3 leading-relaxed text-sm sm:text-base">
                            Following your application and successful interview performance, we are delighted to extend to you a formal <strong>Conditional Offer of Employment</strong> for the position of <strong className="text-blue-900">{offer.terms.role}</strong> at <strong>{SITE.name}</strong>.
                        </p>
                    </div>

                    <div className="p-6 sm:p-8 space-y-6">
                        
                        {/* Mandatory PVG / DBS Conditional Notice Clause */}
                        <div className="bg-amber-50/80 rounded-2xl p-5 border border-amber-200 space-y-2">
                            <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                                <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0" />
                                <span>Mandatory Pre-Employment Security & Compliance Condition</span>
                            </div>
                            <p className="text-xs text-amber-950 leading-relaxed">
                                This offer of employment is <strong>conditional</strong> and strictly subject to satisfactory completion of pre-employment security checks, including membership of the <strong>PVG (Protecting Vulnerable Groups) Scheme</strong> / <strong>Enhanced DBS (Disclosure and Barring Service)</strong> check, UK right-to-work verification, health assessment, and two satisfactory professional employment references.
                            </p>
                        </div>

                        {/* Offer Key Terms Grid */}
                        <h3 className="text-base font-bold text-gray-900 mb-4 border-b border-gray-100 pb-2 uppercase tracking-wider text-xs">
                            Summary of Employment Terms
                        </h3>
                        
                        <div className="grid sm:grid-cols-2 gap-6">
                            <div className="flex items-start gap-3">
                                <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
                                    <FileText className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-gray-500">Position / Role</p>
                                    <p className="font-semibold text-gray-900 text-sm">{offer.terms.role}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="p-2.5 bg-green-50 text-green-700 rounded-xl font-bold text-base flex items-center justify-center w-10 h-10">
                                    £
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-gray-500">Rate of Pay</p>
                                    <p className="font-semibold text-gray-900 text-sm">{displayRate}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
                                    <Clock className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-gray-500">Contract & Hours</p>
                                    <p className="font-semibold text-gray-900 text-sm">
                                        {(offer.terms.contractType || "N/A").replace("_", " ")}
                                        {offer.terms.weeklyHours && ` · ${offer.terms.weeklyHours} hrs/week`}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl">
                                    <Calendar className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-gray-500">Proposed Start Date</p>
                                    <p className="font-semibold text-gray-900 text-sm">{offer.terms.startDate}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="p-2.5 bg-gray-100 text-gray-600 rounded-xl">
                                    <Clock className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-gray-500">Contract Duration</p>
                                    <p className="font-semibold text-gray-900 text-sm">{offer.terms.contractDuration || "Not Applicable"}</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="p-2.5 bg-teal-50 text-teal-600 rounded-xl">
                                    <Calendar className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-gray-500">Holiday Entitlement</p>
                                    <p className="font-semibold text-gray-900 text-sm">{offer.terms.holidayEntitlement || "5.6 weeks per year"}</p>
                                </div>
                            </div>
                        </div>

                        {offer.terms.accruedLeave && (
                            <div className="mt-4 border-t border-gray-100 pt-4">
                                <p className="text-xs font-medium text-gray-500 mb-1">Accrued Leave Terms</p>
                                <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 text-xs text-gray-700">
                                    {offer.terms.accruedLeave}
                                </div>
                            </div>
                        )}
 
                        {offer.terms.additionalTerms && (
                            <div className="mt-6 border-t border-gray-100 pt-4">
                                <h4 className="text-xs font-medium text-gray-500 mb-2">Additional Terms & Conditions</h4>
                                <div className="bg-gray-50 rounded-xl p-4 text-xs text-gray-700 whitespace-pre-wrap border border-gray-100 leading-relaxed">
                                    {offer.terms.additionalTerms}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Digital Signature & Acceptance Section */}
                    <div className="p-6 sm:p-8 bg-gray-50 border-t border-gray-100 space-y-6">
                        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200 space-y-4 shadow-xs">
                            <h4 className="text-xs font-bold text-navy-900 uppercase tracking-wider">Digital Signature & Acceptance</h4>
                            
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1">
                                    Type Your Full Legal Name to Sign
                                </label>
                                <input
                                    type="text"
                                    value={signatureName}
                                    onChange={(e) => setSignatureName(e.target.value)}
                                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-serif italic text-gray-900 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="Full Legal Name"
                                />
                            </div>

                            <label className="flex items-start gap-3 cursor-pointer pt-1">
                                <input
                                    type="checkbox"
                                    checked={agreedToTerms}
                                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                                    className="mt-1 w-4 h-4 text-green-600 rounded border-gray-300 focus:ring-green-500"
                                />
                                <span className="text-xs text-gray-600 leading-relaxed">
                                    I confirm that I have read, understood, and accept the conditional terms outlined in this job offer, including the mandatory PVG / DBS security check requirements. I agree that typing my name above constitutes my legally binding digital signature.
                                </span>
                            </label>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-gray-700 mb-2">
                                Add a note or question (optional)
                            </label>
                            <textarea
                                rows={2}
                                value={candidateNotes}
                                onChange={(e) => setCandidateNotes(e.target.value)}
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-xs focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                                placeholder="Any notes or comments for our HR team..."
                            />
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4">
                            <button
                                onClick={() => handleResponse("accept")}
                                disabled={submitting}
                                className="flex-1 bg-green-600 text-white py-3 px-4 rounded-xl font-bold text-sm hover:bg-green-700 transition shadow-md shadow-green-200 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
                                Accept Conditional Offer
                            </button>
                            <button
                                onClick={() => {
                                    if(confirm("Are you sure you want to decline this offer? This action cannot be undone.")) {
                                        handleResponse("decline");
                                    }
                                }}
                                disabled={submitting}
                                className="sm:w-1/3 bg-white text-red-600 border border-red-200 py-3 px-4 rounded-xl font-bold text-sm hover:bg-red-50 transition disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <XCircle className="w-5 h-5" />}
                                Decline
                            </button>
                        </div>
                    </div>
                </div>

            </motion.div>
        </div>
    );
}
