"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
    Shield, CheckCircle, AlertTriangle, Loader2, Send,
    User, Building, Calendar, Star, FileText,
} from "lucide-react";

const RATING_OPTIONS = [
    { value: "excellent", label: "Excellent", color: "bg-green-100 text-green-700 border-green-300" },
    { value: "good", label: "Good", color: "bg-blue-100 text-blue-700 border-blue-300" },
    { value: "fair", label: "Fair", color: "bg-yellow-100 text-yellow-700 border-yellow-300" },
    { value: "poor", label: "Poor", color: "bg-red-100 text-red-700 border-red-300" },
];

const RATING_QUESTIONS = [
    { key: "attendanceRating", label: "Attendance Record" },
    { key: "punctualityRating", label: "Punctuality" },
    { key: "competenceRating", label: "Competence & Ability" },
    { key: "conductRating", label: "Conduct & Behaviour" },
    { key: "teamworkRating", label: "Teamwork & Communication" },
    { key: "reliabilityRating", label: "Reliability & Trustworthiness" },
];

const RECOMMENDATION_OPTIONS = [
    { value: "strongly_recommend", label: "Strongly Recommend" },
    { value: "recommend", label: "Recommend" },
    { value: "not_recommend", label: "Would Not Recommend" },
    { value: "unable_to_comment", label: "Unable to Comment" },
];

const SUITABILITY_OPTIONS = [
    { value: "yes", label: "Yes — suitable to work with vulnerable adults" },
    { value: "no", label: "No — not suitable" },
    { value: "unable_to_confirm", label: "Unable to confirm" },
];

interface RefData {
    id: string;
    applicantName: string;
    applicantRole: string;
    refereeName: string;
    refereeOrg: string;
    status: string;
    expiresAt: string;
}

export default function ReferenceForm({ initialToken }: { initialToken?: string }) {
    const params = useParams();
    const rawToken = initialToken || (params?.token as string) || "";
    let token = typeof rawToken === "string" ? rawToken.trim() : "";
    let passes = 0;
    while (token.includes("%") && passes < 3) {
        try {
            const decoded = decodeURIComponent(token);
            if (decoded === token) break;
            token = decoded;
            passes++;
        } catch {
            break;
        }
    }

    const [loading, setLoading] = useState(true);
    const [refData, setRefData] = useState<RefData | null>(null);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    // Form state
    const [form, setForm] = useState({
        jobTitle: "",
        employmentStartDate: "",
        employmentEndDate: "",
        reasonForLeaving: "",
        dutiesDescription: "",
        attendanceRating: "",
        punctualityRating: "",
        competenceRating: "",
        conductRating: "",
        teamworkRating: "",
        reliabilityRating: "",
        wouldReemploy: "",
        safeguardingConcerns: false,
        safeguardingDetails: "",
        disciplinaryActions: false,
        disciplinaryDetails: "",
        suitableForVulnerableAdults: "",
        overallRecommendation: "",
        additionalComments: "",
        refereeSignature: "",
    });

    useEffect(() => {
        if (token) {
            loadReference();
        } else {
            setLoading(false);
            setError("Invalid or missing reference token.");
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    async function loadReference() {
        if (!token) return;
        try {
            // Use a public endpoint that verifies token and returns limited data
            const res = await fetch(`/api/references/submit?token=${encodeURIComponent(token)}`);
            if (!res.ok) {
                const data = await res.json();
                setError(data.error || "This reference link is invalid or has expired.");
                return;
            }
            const data = await res.json();
            setRefData(data);

            if (data.status === "completed") {
                setSubmitted(true);
            }
        } catch {
            setError("Unable to load reference form. Please try again later.");
        } finally {
            setLoading(false);
        }
    }

    function updateForm(key: string, value: string | boolean) {
        setForm((prev) => ({ ...prev, [key]: value }));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        // Basic validation
        const missingRatings = RATING_QUESTIONS.filter((q) => !form[q.key as keyof typeof form]);
        if (missingRatings.length > 0) {
            setError("Please complete all rating questions.");
            return;
        }
        if (!form.suitableForVulnerableAdults) {
            setError("Please confirm suitability for working with vulnerable adults.");
            return;
        }
        if (!form.overallRecommendation) {
            setError("Please select an overall recommendation.");
            return;
        }
        if (!form.refereeSignature.trim()) {
            setError("Please type your full name as a signature.");
            return;
        }

        setError("");
        setSubmitting(true);

        try {
            const res = await fetch("/api/references/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token, ...form }),
            });

            if (!res.ok) {
                const data = await res.json();
                setError(data.error || "Failed to submit reference.");
                return;
            }

            setSubmitted(true);
        } catch {
            setError("Failed to submit reference. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    // ── Loading State ──
    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-CareBusiness-50 to-white flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="h-10 w-10 animate-spin text-CareBusiness-500 mx-auto mb-4" />
                    <p className="text-navy-500">Loading reference form...</p>
                </div>
            </div>
        );
    }

    // ── Error State (invalid/expired token) ──
    if (!refData && error) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-CareBusiness-50 to-white flex items-center justify-center px-4">
                <div className="max-w-md mx-auto text-center bg-white rounded-2xl shadow-lg p-8 border border-red-100">
                    <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <h1 className="font-display text-2xl font-bold text-navy-900 mb-2">Link Invalid or Expired</h1>
                    <p className="text-navy-500 mb-6">{error}</p>
                    <p className="text-sm text-navy-400">
                        Please contact Care Business Group at{" "}
                        <a href="mailto:info@carebusiness.com" className="text-CareBusiness-600 underline">info@carebusiness.com</a>
                        {" "}or call <a href="tel:07888326100" className="text-CareBusiness-600 underline">07888326100</a> for
                        a new reference link.
                    </p>
                </div>
            </div>
        );
    }

    // ── Success State ──
    if (submitted) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-CareBusiness-50 to-white flex items-center justify-center px-4">
                <div className="max-w-md mx-auto text-center bg-white rounded-2xl shadow-lg p-8 border border-green-100">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                    <h1 className="font-display text-2xl font-bold text-navy-900 mb-2">Reference Submitted</h1>
                    <p className="text-navy-500 mb-6">
                        Thank you for taking the time to provide a reference for{" "}
                        <strong>{refData?.applicantName}</strong>. Your response has been recorded securely.
                    </p>
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-6 py-3 text-sm font-semibold text-white hover:from-CareBusiness-600 hover:to-CareBusiness-700 transition-all"
                    >
                        Visit Our Website
                    </Link>
                </div>
            </div>
        );
    }

    // ── Main Form ──
    return (
        <div className="min-h-screen bg-gradient-to-b from-CareBusiness-50/50 to-white">
            {/* Header */}
            <div className="bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 text-white py-12">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
                    <h1 className="font-display text-3xl sm:text-4xl font-bold">
                        Employment Reference Form
                    </h1>
                    <p className="mt-3 text-navy-200 text-lg">
                        Care Business Group
                    </p>
                </div>
            </div>

            <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10">
                {/* Context Card */}
                <div className="bg-white rounded-2xl border border-CareBusiness-200 p-6 mb-8 shadow-sm">
                    <div className="flex items-start gap-4">
                        <div className="h-10 w-10 rounded-xl bg-CareBusiness-100 text-CareBusiness-600 flex items-center justify-center shrink-0">
                            <User className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-sm text-navy-500">Reference requested for</p>
                            <p className="font-display text-lg font-bold text-navy-900">{refData?.applicantName}</p>
                            <p className="text-sm text-navy-500">
                                Applied for: <strong>{refData?.applicantRole}</strong>
                            </p>
                        </div>
                    </div>
                    <div className="mt-4 flex items-start gap-4">
                        <div className="h-10 w-10 rounded-xl bg-care-100 text-care-600 flex items-center justify-center shrink-0">
                            <Building className="h-5 w-5" />
                        </div>
                        <div>
                            <p className="text-sm text-navy-500">Reference from</p>
                            <p className="font-semibold text-navy-900">{refData?.refereeName}</p>
                            <p className="text-sm text-navy-500">{refData?.refereeOrg}</p>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* ── Employment Details ── */}
                    <section className="bg-white rounded-2xl border border-CareBusiness-100 p-6 shadow-sm">
                        <h2 className="font-display text-xl font-bold text-navy-900 mb-1 flex items-center gap-2">
                            <Calendar className="h-5 w-5 text-CareBusiness-500" />
                            Employment Details
                        </h2>
                        <p className="text-sm text-navy-400 mb-6">
                            Please provide details of the applicant&apos;s employment with your organisation.
                        </p>

                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-navy-700 mb-1">Job Title / Position *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.jobTitle}
                                    onChange={(e) => updateForm("jobTitle", e.target.value)}
                                    className="w-full rounded-xl border border-CareBusiness-200 px-4 py-3 text-sm text-navy-900 focus:ring-2 focus:ring-CareBusiness-500 focus:border-CareBusiness-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-navy-700 mb-1">Reason for Leaving</label>
                                <input
                                    type="text"
                                    value={form.reasonForLeaving}
                                    onChange={(e) => updateForm("reasonForLeaving", e.target.value)}
                                    className="w-full rounded-xl border border-CareBusiness-200 px-4 py-3 text-sm text-navy-900 focus:ring-2 focus:ring-CareBusiness-500 focus:border-CareBusiness-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-navy-700 mb-1">Employment Start Date *</label>
                                <input
                                    type="date"
                                    required
                                    value={form.employmentStartDate}
                                    onChange={(e) => updateForm("employmentStartDate", e.target.value)}
                                    className="w-full rounded-xl border border-CareBusiness-200 px-4 py-3 text-sm text-navy-900 focus:ring-2 focus:ring-CareBusiness-500 focus:border-CareBusiness-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-navy-700 mb-1">Employment End Date</label>
                                <input
                                    type="date"
                                    value={form.employmentEndDate}
                                    onChange={(e) => updateForm("employmentEndDate", e.target.value)}
                                    className="w-full rounded-xl border border-CareBusiness-200 px-4 py-3 text-sm text-navy-900 focus:ring-2 focus:ring-CareBusiness-500 focus:border-CareBusiness-500 outline-none"
                                />
                            </div>
                        </div>

                        <div className="mt-4">
                            <label className="block text-sm font-medium text-navy-700 mb-1">Brief Description of Duties</label>
                            <textarea
                                rows={3}
                                value={form.dutiesDescription}
                                onChange={(e) => updateForm("dutiesDescription", e.target.value)}
                                className="w-full rounded-xl border border-CareBusiness-200 px-4 py-3 text-sm text-navy-900 focus:ring-2 focus:ring-CareBusiness-500 focus:border-CareBusiness-500 outline-none resize-y"
                                placeholder="Describe the main duties and responsibilities..."
                            />
                        </div>
                    </section>

                    {/* ── Performance Ratings ── */}
                    <section className="bg-white rounded-2xl border border-CareBusiness-100 p-6 shadow-sm">
                        <h2 className="font-display text-xl font-bold text-navy-900 mb-1 flex items-center gap-2">
                            <Star className="h-5 w-5 text-CareBusiness-500" />
                            Performance Assessment
                        </h2>
                        <p className="text-sm text-navy-400 mb-6">
                            Please rate the applicant in the following areas. All ratings are required.
                        </p>

                        <div className="space-y-5">
                            {RATING_QUESTIONS.map((q) => (
                                <div key={q.key}>
                                    <label className="block text-sm font-medium text-navy-700 mb-2">{q.label} *</label>
                                    <div className="flex flex-wrap gap-2">
                                        {RATING_OPTIONS.map((opt) => (
                                            <button
                                                key={opt.value}
                                                type="button"
                                                onClick={() => updateForm(q.key, opt.value)}
                                                className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${form[q.key as keyof typeof form] === opt.value
                                                    ? `${opt.color} ring-2 ring-offset-1 ring-CareBusiness-500`
                                                    : "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100"
                                                    }`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6">
                            <label className="block text-sm font-medium text-navy-700 mb-2">Would you re-employ this person? *</label>
                            <div className="flex flex-wrap gap-2">
                                {[
                                    { value: "yes", label: "Yes" },
                                    { value: "no", label: "No" },
                                    { value: "unsure", label: "Unsure" },
                                ].map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => updateForm("wouldReemploy", opt.value)}
                                        className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${form.wouldReemploy === opt.value
                                            ? "bg-CareBusiness-100 text-CareBusiness-700 border-CareBusiness-300 ring-2 ring-offset-1 ring-CareBusiness-500"
                                            : "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100"
                                            }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* ── Safeguarding & Disciplinary (Care Inspectorate requirement) ── */}
                    <section className="bg-white rounded-2xl border border-CareBusiness-100 p-6 shadow-sm">
                        <h2 className="font-display text-xl font-bold text-navy-900 mb-1 flex items-center gap-2">
                            <Shield className="h-5 w-5 text-CareBusiness-500" />
                            Safeguarding & Conduct
                        </h2>
                        <p className="text-sm text-navy-400 mb-6">
                            As a regulated care provider, we are required to ask the following questions
                            in line with Care Inspectorate and SSSC requirements.
                        </p>

                        {/* Safeguarding */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-navy-700 mb-2">
                                Are you aware of any safeguarding concerns involving this person? *
                            </label>
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => updateForm("safeguardingConcerns", true)}
                                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${form.safeguardingConcerns === true
                                        ? "bg-red-100 text-red-700 border-red-300 ring-2 ring-offset-1 ring-red-400"
                                        : "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100"
                                        }`}
                                >
                                    Yes
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { updateForm("safeguardingConcerns", false); updateForm("safeguardingDetails", ""); }}
                                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${form.safeguardingConcerns === false
                                        ? "bg-green-100 text-green-700 border-green-300 ring-2 ring-offset-1 ring-green-400"
                                        : "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100"
                                        }`}
                                >
                                    No
                                </button>
                            </div>
                            {form.safeguardingConcerns && (
                                <textarea
                                    rows={3}
                                    required
                                    value={form.safeguardingDetails}
                                    onChange={(e) => updateForm("safeguardingDetails", e.target.value)}
                                    className="mt-3 w-full rounded-xl border border-red-200 px-4 py-3 text-sm text-navy-900 focus:ring-2 focus:ring-red-400 focus:border-red-400 outline-none resize-y"
                                    placeholder="Please provide details of any safeguarding concerns..."
                                />
                            )}
                        </div>

                        {/* Disciplinary */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-navy-700 mb-2">
                                Were there any disciplinary actions or formal warnings during their employment? *
                            </label>
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => updateForm("disciplinaryActions", true)}
                                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${form.disciplinaryActions === true
                                        ? "bg-red-100 text-red-700 border-red-300 ring-2 ring-offset-1 ring-red-400"
                                        : "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100"
                                        }`}
                                >
                                    Yes
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { updateForm("disciplinaryActions", false); updateForm("disciplinaryDetails", ""); }}
                                    className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all ${form.disciplinaryActions === false
                                        ? "bg-green-100 text-green-700 border-green-300 ring-2 ring-offset-1 ring-green-400"
                                        : "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100"
                                        }`}
                                >
                                    No
                                </button>
                            </div>
                            {form.disciplinaryActions && (
                                <textarea
                                    rows={3}
                                    required
                                    value={form.disciplinaryDetails}
                                    onChange={(e) => updateForm("disciplinaryDetails", e.target.value)}
                                    className="mt-3 w-full rounded-xl border border-red-200 px-4 py-3 text-sm text-navy-900 focus:ring-2 focus:ring-red-400 focus:border-red-400 outline-none resize-y"
                                    placeholder="Please provide details..."
                                />
                            )}
                        </div>

                        {/* Suitability */}
                        <div className="mb-6">
                            <label className="block text-sm font-medium text-navy-700 mb-2">
                                In your opinion, is this person suitable to work with vulnerable adults? *
                            </label>
                            <div className="space-y-2">
                                {SUITABILITY_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => updateForm("suitableForVulnerableAdults", opt.value)}
                                        className={`block w-full text-left px-4 py-3 rounded-xl text-sm font-medium border transition-all ${form.suitableForVulnerableAdults === opt.value
                                            ? "bg-CareBusiness-50 text-CareBusiness-700 border-CareBusiness-300 ring-2 ring-offset-1 ring-CareBusiness-500"
                                            : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                                            }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* ── Overall Recommendation ── */}
                    <section className="bg-white rounded-2xl border border-CareBusiness-100 p-6 shadow-sm">
                        <h2 className="font-display text-xl font-bold text-navy-900 mb-1 flex items-center gap-2">
                            <FileText className="h-5 w-5 text-CareBusiness-500" />
                            Overall Recommendation
                        </h2>
                        <p className="text-sm text-navy-400 mb-6">
                            Your overall assessment of the applicant&apos;s suitability for employment in care.
                        </p>

                        <div className="mb-6">
                            <label className="block text-sm font-medium text-navy-700 mb-2">Overall Recommendation *</label>
                            <div className="grid sm:grid-cols-2 gap-2">
                                {RECOMMENDATION_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => updateForm("overallRecommendation", opt.value)}
                                        className={`px-4 py-3 rounded-xl text-sm font-semibold border transition-all ${form.overallRecommendation === opt.value
                                            ? "bg-CareBusiness-50 text-CareBusiness-700 border-CareBusiness-300 ring-2 ring-offset-1 ring-CareBusiness-500"
                                            : "bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100"
                                            }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-navy-700 mb-1">Additional Comments</label>
                            <textarea
                                rows={4}
                                value={form.additionalComments}
                                onChange={(e) => updateForm("additionalComments", e.target.value)}
                                className="w-full rounded-xl border border-CareBusiness-200 px-4 py-3 text-sm text-navy-900 focus:ring-2 focus:ring-CareBusiness-500 focus:border-CareBusiness-500 outline-none resize-y"
                                placeholder="Any additional information you'd like to share..."
                            />
                        </div>
                    </section>

                    {/* ── Declaration & Signature ── */}
                    <section className="bg-white rounded-2xl border border-CareBusiness-100 p-6 shadow-sm">
                        <h2 className="font-display text-xl font-bold text-navy-900 mb-4">Declaration</h2>
                        <div className="bg-CareBusiness-50 rounded-xl p-4 border border-CareBusiness-100 mb-6">
                            <p className="text-sm text-navy-700 leading-relaxed">
                                I confirm that the information provided in this reference is accurate and given in good faith.
                                I understand that this information will be used to assess the applicant&apos;s suitability for
                                employment in a regulated care setting. I consent to this information being shared with
                                Care Business Group for recruitment purposes.
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-navy-700 mb-1">
                                Type your full name as a signature *
                            </label>
                            <input
                                type="text"
                                required
                                value={form.refereeSignature}
                                onChange={(e) => updateForm("refereeSignature", e.target.value)}
                                className="w-full rounded-xl border border-CareBusiness-200 px-4 py-3 text-sm text-navy-900 focus:ring-2 focus:ring-CareBusiness-500 focus:border-CareBusiness-500 outline-none"
                                style={{ fontFamily: "'Brush Script MT', 'Segoe Script', cursive", fontSize: "18px" }}
                                placeholder="Your full name"
                            />
                        </div>

                        <div className="mt-4 text-xs text-navy-400 leading-relaxed">
                            <strong>Privacy Notice:</strong> Your responses will be stored securely by Care Business Group
                            and used solely for assessing the applicant&apos;s suitability for employment. Data will be retained for
                            6 months (unsuccessful applications) or duration of employment + 6 years (successful applicants) in
                            compliance with UK GDPR and the Data Protection Act 2018. Our lawful basis is legitimate interest
                            under Article 6(1)(f). For more information, please contact{" "}
                            <a href="mailto:info@carebusiness.com" className="text-CareBusiness-600 underline">info@carebusiness.com</a>.
                        </div>
                    </section>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-8 py-4 text-lg font-bold text-white hover:from-CareBusiness-600 hover:to-CareBusiness-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {submitting ? (
                            <>
                                <Loader2 className="h-5 w-5 animate-spin" /> Submitting...
                            </>
                        ) : (
                            <>
                                <Send className="h-5 w-5" /> Submit Reference
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
