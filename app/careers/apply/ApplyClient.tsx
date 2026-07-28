"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
    ArrowLeft, ArrowRight, Upload, CheckCircle, Loader2, AlertTriangle,
    User, Briefcase, ShieldCheck, GraduationCap, Clock, Car, Heart, FileText,
    Plus, Trash2,
} from "lucide-react";
import { HoneypotField } from "@/components/ui/HoneypotField";
import {
    QUALIFICATION_OPTIONS,
    DAYS_OF_WEEK,
    SHIFT_TYPES,
    WEEKLY_HOURS_OPTIONS,
    RIGHT_TO_WORK_TYPES,
    TITLE_OPTIONS,
} from "@/lib/ats";

interface JobListing {
    id: string;
    title: string;
    slug: string;
    type: string;
    location: string;
    description: string;
    active: boolean;
    requiresSSSC: boolean;
    preferredQualifications: string | null;
    createdAt: string;
    updatedAt: string;
}

/* ── Step Labels ── */
const STEPS = [
    { label: "Personal Details", icon: User },
    { label: "Right to Work & PVG", icon: ShieldCheck },
    { label: "Qualifications", icon: GraduationCap },
    { label: "Experience", icon: Briefcase },
    { label: "Availability", icon: Clock },
    { label: "Health & Driving", icon: Car },
    { label: "Documents & Declaration", icon: FileText },
];

export default function ApplyClient({ initialJobs }: { initialJobs: JobListing[] }) {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-white flex items-center justify-center">
                <Loader2 className="h-8 w-8 text-CareBusiness-600 animate-spin" />
            </div>
        }>
            <ApplyForm initialJobs={initialJobs} />
        </Suspense>
    );
}

/* ── TypeScript helpers ── */
interface QualEntry { name: string; year: string }
interface EmpEntry { employer: string; role: string; startDate: string; endDate: string; duties: string; reasonForLeaving: string }
interface RefEntry { name: string; relationship: string; organisation: string; phone: string; email: string; isEmployer: boolean }

const inputClass = "w-full rounded-xl border border-CareBusiness-200 px-4 py-3 text-navy-900 focus:ring-2 focus:ring-CareBusiness-500 focus:border-CareBusiness-500 outline-none transition-all";
const labelClass = "block text-sm font-semibold text-navy-900 mb-2";
const checkClass = "mt-1 h-5 w-5 rounded border-CareBusiness-300 text-CareBusiness-600 focus:ring-CareBusiness-500";

function ApplyForm({ initialJobs }: { initialJobs: JobListing[] }) {
    const ROLE_OPTIONS = initialJobs.map((r) => r.title);
    const searchParams = useSearchParams();
    const preselectedRole = searchParams.get("role") || "";

    const [step, setStep] = useState(0);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [cvName, setCvName] = useState<string | null>(null);
    const [cvFile, setCvFile] = useState<File | null>(null);

    // ── Form State ──
    const [role, setRole] = useState(preselectedRole);
    const [title, setTitle] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [dateOfBirth, setDateOfBirth] = useState("");
    const [nationality, setNationality] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [city, setCity] = useState("");
    const [postcode, setPostcode] = useState("");

    const [rightToWork, setRightToWork] = useState(false);
    const [rightToWorkType, setRightToWorkType] = useState("");
    const [visaExpiryDate, setVisaExpiryDate] = useState("");
    const [shareCode, setShareCode] = useState("");

    const [pvgMember, setPvgMember] = useState(false);
    const [pvgWillingToApply, setPvgWillingToApply] = useState(false);
    const [pvgMembershipNumber, setPvgMembershipNumber] = useState("");
    const [pvgUpdateService, setPvgUpdateService] = useState(false);

    const [ssscRegistered, setSsscRegistered] = useState(false);
    const [ssscNumber, setSsscNumber] = useState("");
    const [ssscWillingToReg, setSsscWillingToReg] = useState(false);

    const [nmcRegistered, setNmcRegistered] = useState(false);
    const [nmcPinNumber, setNmcPinNumber] = useState("");

    const [qualifications, setQualifications] = useState<QualEntry[]>([]);
    const [newQualName, setNewQualName] = useState("");
    const [newQualYear, setNewQualYear] = useState("");

    const [yearsExperience, setYearsExperience] = useState(0);
    const [experienceDetails, setExperienceDetails] = useState("");
    const [employmentHistory, setEmploymentHistory] = useState<EmpEntry[]>([
        { employer: "", role: "", startDate: "", endDate: "", duties: "", reasonForLeaving: "" },
    ]);

    const [references, setReferences] = useState<RefEntry[]>([
        { name: "", relationship: "", organisation: "", phone: "", email: "", isEmployer: true },
        { name: "", relationship: "", organisation: "", phone: "", email: "", isEmployer: false },
    ]);

    const [hasDrivingLicense, setHasDrivingLicense] = useState(false);
    const [hasOwnVehicle, setHasOwnVehicle] = useState(false);

    const [availableDays, setAvailableDays] = useState<string[]>([]);
    const [availableShifts, setAvailableShifts] = useState<string[]>([]);
    const [weeklyHours, setWeeklyHours] = useState("");
    const [earliestStartDate, setEarliestStartDate] = useState("");

    const [fitForRole, setFitForRole] = useState(false);
    const [healthConditions, setHealthConditions] = useState("");

    const [coverLetter, setCoverLetter] = useState("");

    const [criminalConvictions, setCriminalConvictions] = useState(false);
    const [convictionDetails, setConvictionDetails] = useState("");
    const [gdprConsent, setGdprConsent] = useState(false);
    const [declarationSigned, setDeclarationSigned] = useState(false);
    const [dataRetentionConsent, setDataRetentionConsent] = useState(false);

    // Pre-select role from URL
    useEffect(() => {
        if (preselectedRole) setRole(preselectedRole);
    }, [preselectedRole]);

    // Determine if current role is a nursing role
    const isNursingRole = role.toLowerCase().includes("nurse");
    const roleRequiresSSSC = (() => {
        const selectedJob = initialJobs.find(j => j.title === role);
        return selectedJob?.requiresSSSC ?? false;
    })();

    // ── Step Validation ──
    function validateStep(s: number): string | null {
        switch (s) {
            case 0: {
                if (!role) return "Please select a role.";
                if (!title) return "Please select a title.";
                if (!firstName.trim()) return "First name is required.";
                if (!lastName.trim()) return "Last name is required.";
                if (!dateOfBirth) return "Date of birth is required.";
                if (!nationality.trim()) return "Nationality is required.";
                if (!email.trim()) return "Email is required.";
                if (!phone.trim()) return "Phone number is required.";
                if (!address.trim()) return "Address is required.";
                if (!city.trim()) return "City/town is required.";
                if (!postcode.trim()) return "Postcode is required.";
                return null;
            }
            case 1: {
                if (!rightToWork) return "You must confirm your right to work in the UK to proceed.";
                if (!rightToWorkType) return "Please select your right to work type.";
                if ((rightToWorkType === "visa" || rightToWorkType === "eu_pre_settled") && !visaExpiryDate) {
                    return "Please provide the expiry date for your visa/status.";
                }
                if (!pvgMember && !pvgWillingToApply) return "You must either hold PVG membership or be willing to apply.";
                return null;
            }
            case 2:
                return null; // Qualifications are optional
            case 3:
                return null; // Experience details are optional (yearsExperience can be 0)
            case 4: {
                if (availableDays.length === 0) return "Please select at least one available day.";
                if (availableShifts.length === 0) return "Please select at least one shift type.";
                if (!weeklyHours) return "Please select your weekly hours preference.";
                return null;
            }
            case 5:
                return null;
            case 6: {
                if (!gdprConsent) return "You must consent to data processing to submit your application.";
                if (!declarationSigned) return "You must sign the declaration to submit your application.";
                if (!dataRetentionConsent) return "You must consent to data retention.";
                return null;
            }
            default:
                return null;
        }
    }

    function nextStep() {
        const err = validateStep(step);
        if (err) {
            setError(err);
            return;
        }
        setError(null);
        setStep((s) => Math.min(s + 1, STEPS.length - 1));
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function prevStep() {
        setError(null);
        setStep((s) => Math.max(s - 1, 0));
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    // ── Helpers for dynamic arrays ──
    function addQualification() {
        if (!newQualName) return;
        setQualifications((q) => [...q, { name: newQualName, year: newQualYear }]);
        setNewQualName("");
        setNewQualYear("");
    }

    function removeQualification(index: number) {
        setQualifications((q) => q.filter((_, i) => i !== index));
    }

    function updateEmployment(index: number, field: keyof EmpEntry, value: string) {
        setEmploymentHistory((h) => h.map((e, i) => i === index ? { ...e, [field]: value } : e));
    }

    function addEmployment() {
        setEmploymentHistory((h) => [...h, { employer: "", role: "", startDate: "", endDate: "", duties: "", reasonForLeaving: "" }]);
    }

    function removeEmployment(index: number) {
        if (employmentHistory.length <= 1) return;
        setEmploymentHistory((h) => h.filter((_, i) => i !== index));
    }

    function updateReference(index: number, field: keyof RefEntry, value: string | boolean) {
        setReferences((r) => r.map((ref, i) => i === index ? { ...ref, [field]: value } : ref));
    }

    function addReference() {
        setReferences((r) => [...r, { name: "", relationship: "", organisation: "", phone: "", email: "", isEmployer: false }]);
    }

    function removeReference(index: number) {
        if (references.length <= 2) return;
        setReferences((r) => r.filter((_, i) => i !== index));
    }

    function toggleDay(day: string) {
        setAvailableDays((d) => d.includes(day) ? d.filter((x) => x !== day) : [...d, day]);
    }

    function toggleShift(shift: string) {
        setAvailableShifts((s) => s.includes(shift) ? s.filter((x) => x !== shift) : [...s, shift]);
    }

    // ── Submit ──
    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const err = validateStep(step);
        if (err) {
            setError(err);
            return;
        }
        setError(null);
        setSubmitting(true);

        const formData = new FormData();

        // Honeypot
        const honeypotEl = document.querySelector<HTMLInputElement>("input[name='website']");
        if (honeypotEl?.value) {
            formData.append("website", honeypotEl.value);
        }

        formData.append("role", role);
        formData.append("title", title);
        formData.append("firstName", firstName);
        formData.append("lastName", lastName);
        formData.append("dateOfBirth", dateOfBirth);
        formData.append("nationality", nationality);
        formData.append("email", email);
        formData.append("phone", phone);
        formData.append("address", address);
        formData.append("city", city);
        formData.append("postcode", postcode);

        formData.append("rightToWork", String(rightToWork));
        formData.append("rightToWorkType", rightToWorkType);
        formData.append("visaExpiryDate", visaExpiryDate);
        formData.append("shareCode", shareCode);

        formData.append("pvgMember", String(pvgMember));
        formData.append("pvgWillingToApply", String(pvgWillingToApply));
        formData.append("pvgMembershipNumber", pvgMembershipNumber);
        formData.append("pvgUpdateService", String(pvgUpdateService));

        formData.append("ssscRegistered", String(ssscRegistered));
        formData.append("ssscNumber", ssscNumber);
        formData.append("ssscWillingToReg", String(ssscWillingToReg));

        formData.append("nmcRegistered", String(nmcRegistered));
        formData.append("nmcPinNumber", nmcPinNumber);

        formData.append("qualifications", JSON.stringify(qualifications));
        formData.append("yearsExperience", String(yearsExperience));
        formData.append("experienceDetails", experienceDetails);
        formData.append("employmentHistory", JSON.stringify(employmentHistory.filter((e) => e.employer.trim())));
        formData.append("references", JSON.stringify(references.filter((r) => r.name.trim())));

        formData.append("hasDrivingLicense", String(hasDrivingLicense));
        formData.append("hasOwnVehicle", String(hasOwnVehicle));

        formData.append("availableDays", JSON.stringify(availableDays));
        formData.append("availableShifts", JSON.stringify(availableShifts));
        formData.append("weeklyHours", weeklyHours);
        formData.append("earliestStartDate", earliestStartDate);

        formData.append("fitForRole", String(fitForRole));
        formData.append("healthConditions", healthConditions);

        formData.append("coverLetter", coverLetter);

        formData.append("criminalConvictions", String(criminalConvictions));
        formData.append("convictionDetails", convictionDetails);
        formData.append("gdprConsent", String(gdprConsent));
        formData.append("declarationSigned", String(declarationSigned));
        formData.append("dataRetentionConsent", String(dataRetentionConsent));

        if (cvFile) formData.append("cv", cvFile);

        try {
            const res = await fetch("/api/applications", { method: "POST", body: formData });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Something went wrong");
            }
            setSubmitted(true);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to submit. Please try again.");
        } finally {
            setSubmitting(false);
        }
    }

    /* ── Success Screen ── */
    if (submitted) {
        return (
            <>
                <section className="page-header">
                    <div className="relative mx-auto max-w-site px-4 sm:px-6 lg:px-8 text-center">
                        <h1 className="font-display text-4xl sm:text-5xl font-bold">Application Submitted</h1>
                    </div>
                </section>
                <section className="bg-white py-20">
                    <div className="mx-auto max-w-lg text-center">
                        <div className="mx-auto h-20 w-20 rounded-full bg-care-100 flex items-center justify-center mb-6">
                            <CheckCircle className="h-10 w-10 text-care-600" />
                        </div>
                        <h2 className="font-display text-2xl font-bold text-navy-900">Thank You!</h2>
                        <p className="mt-4 text-navy-600 text-lg">
                            Your application has been received and will be screened by our recruitment system.
                            If your application meets our criteria, our team will be in touch within 5 working days.
                        </p>
                        <p className="mt-3 text-navy-500 text-sm">
                            A confirmation has been noted. Please check your email for any follow-up correspondence.
                        </p>
                        <div className="mt-8 flex gap-4 justify-center">
                            <Link
                                href="/careers"
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-7 py-3.5 font-semibold text-white hover:from-CareBusiness-600 hover:to-CareBusiness-700 transition-all shadow-md"
                            >
                                Back to Careers
                            </Link>
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 rounded-xl border-2 border-CareBusiness-300 px-7 py-3.5 font-semibold text-CareBusiness-700 hover:bg-CareBusiness-50 transition-colors"
                            >
                                Home
                            </Link>
                        </div>
                    </div>
                </section>
            </>
        );
    }

    /* ── Render Steps ── */

    return (
        <>
            <section className="page-header">
                <div className="relative mx-auto max-w-site px-4 sm:px-6 lg:px-8">
                    <Link
                        href="/careers"
                        className="inline-flex items-center gap-1.5 text-sm text-CareBusiness-300 hover:text-white mb-6 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" /> Back to Careers
                    </Link>
                    <h1 className="font-display text-4xl sm:text-5xl font-bold">Apply Now</h1>
                    <p className="mt-4 text-lg text-navy-200 max-w-2xl">
                        Complete all sections below. Your application will be automatically screened against role requirements.
                        Fields marked <span className="text-red-300">*</span> are required.
                    </p>
                </div>
            </section>

            <section className="bg-white py-10 sm:py-14">
                <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">

                    {/* Progress Steps */}
                    <div className="mb-10">
                        <div className="flex items-center justify-between mb-3">
                            {STEPS.map((s, i) => {
                                const Icon = s.icon;
                                const done = i < step;
                                const active = i === step;
                                return (
                                    <div key={s.label} className="flex flex-col items-center flex-1">
                                        <div
                                            className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${done
                                                ? "bg-care-500 text-white"
                                                : active
                                                    ? "bg-CareBusiness-500 text-white ring-4 ring-CareBusiness-200"
                                                    : "bg-CareBusiness-100 text-navy-400"
                                                }`}
                                        >
                                            {done ? <CheckCircle className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                                        </div>
                                        <span className={`mt-2 text-xs text-center hidden sm:block ${active ? "text-CareBusiness-700 font-semibold" : "text-navy-400"}`}>
                                            {s.label}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="relative h-2 bg-CareBusiness-100 rounded-full overflow-hidden">
                            <div
                                className="absolute inset-y-0 left-0 bg-gradient-to-r from-CareBusiness-500 to-care-500 rounded-full transition-all duration-500"
                                style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
                            />
                        </div>
                        <p className="text-sm text-navy-500 mt-3 sm:hidden font-medium">
                            Step {step + 1} of {STEPS.length}: {STEPS[step].label}
                        </p>
                    </div>

                    {error && (
                        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-red-700 text-sm mb-6 flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 shrink-0" />
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <HoneypotField />

                        {/* ═══════════ STEP 0: Personal Details ═══════════ */}
                        {step === 0 && (
                            <div className="space-y-6">
                                <h3 className="font-display text-xl font-bold text-navy-900 border-b border-CareBusiness-100 pb-3 flex items-center gap-2">
                                    <User className="h-5 w-5 text-CareBusiness-500" /> Personal Details
                                </h3>

                                {/* Role */}
                                <div>
                                    <label htmlFor="role" className={labelClass}>
                                        Role Applying For <span className="text-red-500">*</span>
                                    </label>
                                    <select id="role" value={role} onChange={(e) => setRole(e.target.value)} required className={inputClass}>
                                        <option value="">Select a role...</option>
                                        {ROLE_OPTIONS.map((r) => (
                                            <option key={r} value={r}>{r}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="grid sm:grid-cols-4 gap-4">
                                    <div>
                                        <label htmlFor="title" className={labelClass}>Title <span className="text-red-500">*</span></label>
                                        <select id="title" value={title} onChange={(e) => setTitle(e.target.value)} required className={inputClass}>
                                            <option value="">—</option>
                                            {TITLE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                                        </select>
                                    </div>
                                    <div className="sm:col-span-3 grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="firstName" className={labelClass}>First Name <span className="text-red-500">*</span></label>
                                            <input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required className={inputClass} placeholder="First name" />
                                        </div>
                                        <div>
                                            <label htmlFor="lastName" className={labelClass}>Last Name <span className="text-red-500">*</span></label>
                                            <input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required className={inputClass} placeholder="Last name" />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="dateOfBirth" className={labelClass}>Date of Birth <span className="text-red-500">*</span></label>
                                        <input id="dateOfBirth" type="date" value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} required className={inputClass} />
                                    </div>
                                    <div>
                                        <label htmlFor="nationality" className={labelClass}>Nationality <span className="text-red-500">*</span></label>
                                        <input id="nationality" value={nationality} onChange={(e) => setNationality(e.target.value)} required className={inputClass} placeholder="e.g. British" />
                                    </div>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="email" className={labelClass}>Email <span className="text-red-500">*</span></label>
                                        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className={inputClass} placeholder="your.email@example.com" />
                                    </div>
                                    <div>
                                        <label htmlFor="phone" className={labelClass}>Phone <span className="text-red-500">*</span></label>
                                        <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required className={inputClass} placeholder="07XXX XXXXXX" />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="address" className={labelClass}>Address <span className="text-red-500">*</span></label>
                                    <input id="address" value={address} onChange={(e) => setAddress(e.target.value)} required className={inputClass} placeholder="Street address" />
                                </div>
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="city" className={labelClass}>City / Town <span className="text-red-500">*</span></label>
                                        <input id="city" value={city} onChange={(e) => setCity(e.target.value)} required className={inputClass} placeholder="e.g. Glasgow" />
                                    </div>
                                    <div>
                                        <label htmlFor="postcode" className={labelClass}>Postcode <span className="text-red-500">*</span></label>
                                        <input id="postcode" value={postcode} onChange={(e) => setPostcode(e.target.value)} required className={inputClass} placeholder="e.g. G2 4JR" />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ═══════════ STEP 1: Right to Work & PVG ═══════════ */}
                        {step === 1 && (
                            <div className="space-y-6">
                                <h3 className="font-display text-xl font-bold text-navy-900 border-b border-CareBusiness-100 pb-3 flex items-center gap-2">
                                    <ShieldCheck className="h-5 w-5 text-CareBusiness-500" /> Right to Work & Regulatory
                                </h3>

                                <div className="bg-CareBusiness-50 border border-CareBusiness-200 rounded-xl p-4 text-sm text-navy-700">
                                    <strong>Legal requirement:</strong> Under the Immigration, Asylum and Nationality Act 2006, we are required
                                    to verify that all employees have the right to work in the UK before employment commences.
                                </div>

                                <label className="flex items-start gap-3 cursor-pointer">
                                    <input type="checkbox" checked={rightToWork} onChange={(e) => setRightToWork(e.target.checked)} className={checkClass} />
                                    <span className="text-sm text-navy-700">
                                        I confirm I have the legal right to work in the United Kingdom <span className="text-red-500">*</span>
                                    </span>
                                </label>

                                {rightToWork && (
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className={labelClass}>Right to Work Type <span className="text-red-500">*</span></label>
                                            <select value={rightToWorkType} onChange={(e) => setRightToWorkType(e.target.value)} className={inputClass}>
                                                <option value="">Select...</option>
                                                {RIGHT_TO_WORK_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                                            </select>
                                        </div>
                                        {(rightToWorkType === "visa" || rightToWorkType === "eu_pre_settled") && (
                                            <div>
                                                <label className={labelClass}>Expiry Date <span className="text-red-500">*</span></label>
                                                <input type="date" value={visaExpiryDate} onChange={(e) => setVisaExpiryDate(e.target.value)} className={inputClass} />
                                            </div>
                                        )}
                                        {(rightToWorkType === "eu_settled" || rightToWorkType === "eu_pre_settled" || rightToWorkType === "visa") && (
                                            <div>
                                                <label className={labelClass}>UK Gov Share Code <span className="text-navy-400 font-normal">(if applicable)</span></label>
                                                <input value={shareCode} onChange={(e) => setShareCode(e.target.value)} className={inputClass} placeholder="e.g. ABC123DEF" />
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* PVG */}
                                <div className="border-t border-CareBusiness-100 pt-6">
                                    <h4 className="font-display text-lg font-bold text-navy-900 mb-3">PVG Scheme (Disclosure Scotland)</h4>
                                    <p className="text-sm text-navy-500 mb-4">
                                        All care workers in Scotland must be members of the PVG Scheme to work in regulated roles.
                                    </p>
                                    <div className="space-y-3">
                                        <label className="flex items-start gap-3 cursor-pointer">
                                            <input type="checkbox" checked={pvgMember} onChange={(e) => { setPvgMember(e.target.checked); if (e.target.checked) setPvgWillingToApply(false); }} className={checkClass} />
                                            <span className="text-sm text-navy-700">I am a current PVG Scheme member</span>
                                        </label>
                                        {pvgMember && (
                                            <div className="ml-8 grid sm:grid-cols-2 gap-4">
                                                <div>
                                                    <label className={labelClass}>PVG Membership Number</label>
                                                    <input value={pvgMembershipNumber} onChange={(e) => setPvgMembershipNumber(e.target.value)} className={inputClass} placeholder="Membership number" />
                                                </div>
                                                <label className="flex items-start gap-3 cursor-pointer mt-8">
                                                    <input type="checkbox" checked={pvgUpdateService} onChange={(e) => setPvgUpdateService(e.target.checked)} className={checkClass} />
                                                    <span className="text-sm text-navy-700">Registered for PVG Update Service</span>
                                                </label>
                                            </div>
                                        )}
                                        {!pvgMember && (
                                            <label className="flex items-start gap-3 cursor-pointer">
                                                <input type="checkbox" checked={pvgWillingToApply} onChange={(e) => setPvgWillingToApply(e.target.checked)} className={checkClass} />
                                                <span className="text-sm text-navy-700">I am willing to apply for PVG Scheme membership</span>
                                            </label>
                                        )}
                                    </div>
                                </div>

                                {/* SSSC */}
                                <div className="border-t border-CareBusiness-100 pt-6">
                                    <h4 className="font-display text-lg font-bold text-navy-900 mb-3">
                                        SSSC Registration
                                        {roleRequiresSSSC && <span className="text-red-500 text-sm ml-2">(Required for this role)</span>}
                                    </h4>
                                    <div className="space-y-3">
                                        <label className="flex items-start gap-3 cursor-pointer">
                                            <input type="checkbox" checked={ssscRegistered} onChange={(e) => { setSsscRegistered(e.target.checked); if (e.target.checked) setSsscWillingToReg(false); }} className={checkClass} />
                                            <span className="text-sm text-navy-700">I am registered with the Scottish Social Services Council (SSSC)</span>
                                        </label>
                                        {ssscRegistered && (
                                            <div className="ml-8">
                                                <label className={labelClass}>SSSC Registration Number</label>
                                                <input value={ssscNumber} onChange={(e) => setSsscNumber(e.target.value)} className={inputClass} placeholder="SSSC number" />
                                            </div>
                                        )}
                                        {!ssscRegistered && (
                                            <label className="flex items-start gap-3 cursor-pointer">
                                                <input type="checkbox" checked={ssscWillingToReg} onChange={(e) => setSsscWillingToReg(e.target.checked)} className={checkClass} />
                                                <span className="text-sm text-navy-700">I am willing to register with SSSC</span>
                                            </label>
                                        )}
                                    </div>
                                </div>

                                {/* NMC (nurses only) */}
                                {isNursingRole && (
                                    <div className="border-t border-CareBusiness-100 pt-6">
                                        <h4 className="font-display text-lg font-bold text-navy-900 mb-3">
                                            NMC Registration <span className="text-red-500 text-sm">(Required for nursing roles)</span>
                                        </h4>
                                        <label className="flex items-start gap-3 cursor-pointer mb-3">
                                            <input type="checkbox" checked={nmcRegistered} onChange={(e) => setNmcRegistered(e.target.checked)} className={checkClass} />
                                            <span className="text-sm text-navy-700">I hold a current NMC registration</span>
                                        </label>
                                        {nmcRegistered && (
                                            <div>
                                                <label className={labelClass}>NMC PIN Number</label>
                                                <input value={nmcPinNumber} onChange={(e) => setNmcPinNumber(e.target.value)} className={inputClass} placeholder="NMC PIN" />
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ═══════════ STEP 2: Qualifications ═══════════ */}
                        {step === 2 && (
                            <div className="space-y-6">
                                <h3 className="font-display text-xl font-bold text-navy-900 border-b border-CareBusiness-100 pb-3 flex items-center gap-2">
                                    <GraduationCap className="h-5 w-5 text-CareBusiness-500" /> Qualifications & Training
                                </h3>

                                <p className="text-sm text-navy-500">
                                    Add any relevant care qualifications, certifications, or training you hold.
                                    Select from the list or add your own.
                                </p>

                                {/* Listed qualifications */}
                                {qualifications.length > 0 && (
                                    <div className="space-y-2">
                                        {qualifications.map((q, i) => (
                                            <div key={i} className="flex items-center gap-3 bg-CareBusiness-50 rounded-xl px-4 py-3 border border-CareBusiness-200">
                                                <GraduationCap className="h-4 w-4 text-CareBusiness-500 shrink-0" />
                                                <span className="text-sm text-navy-800 flex-1 font-medium">{q.name}</span>
                                                {q.year && <span className="text-xs text-navy-400">{q.year}</span>}
                                                <button type="button" onClick={() => removeQualification(i)} className="text-red-400 hover:text-red-600">
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Add qualification */}
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <div className="flex-1">
                                        <select value={newQualName} onChange={(e) => setNewQualName(e.target.value)} className={inputClass}>
                                            <option value="">Select qualification...</option>
                                            {QUALIFICATION_OPTIONS.map((q) => (
                                                <option key={q} value={q}>{q}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="w-28">
                                        <input
                                            type="text"
                                            placeholder="Year"
                                            value={newQualYear}
                                            onChange={(e) => setNewQualYear(e.target.value)}
                                            className={inputClass}
                                            maxLength={4}
                                        />
                                    </div>
                                    <button
                                        type="button"
                                        onClick={addQualification}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-CareBusiness-500 px-4 py-3 text-sm font-semibold text-white hover:bg-CareBusiness-600 transition-colors"
                                    >
                                        <Plus className="h-4 w-4" /> Add
                                    </button>
                                </div>

                                {/* Show role-preferred quals */}
                                {role && (() => {
                                    const selectedJob = initialJobs.find(j => j.title === role);
                                    if (!selectedJob || !selectedJob.preferredQualifications) return null;

                                    const prefs = selectedJob.preferredQualifications.split(",").map(q => q.trim());
                                    if (prefs.length === 0 || (prefs.length === 1 && !prefs[0])) return null;

                                    return (
                                        <div className="bg-care-50 border border-care-200 rounded-xl p-4">
                                            <p className="text-sm font-semibold text-care-800 mb-2">Preferred qualifications for {selectedJob.title}:</p>
                                            <ul className="text-sm text-care-700 space-y-1">
                                                {prefs.map((q) => {
                                                    const held = qualifications.some((qq) => qq.name.toLowerCase().includes(q.toLowerCase()));
                                                    return (
                                                        <li key={q} className="flex items-center gap-2">
                                                            {held ? (
                                                                <CheckCircle className="h-4 w-4 text-care-500" />
                                                            ) : (
                                                                <span className="h-4 w-4 rounded-full border-2 border-care-300 shrink-0" />
                                                            )}
                                                            {q}
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        </div>
                                    );
                                })()}
                            </div>
                        )}

                        {/* ═══════════ STEP 3: Experience ═══════════ */}
                        {step === 3 && (
                            <div className="space-y-6">
                                <h3 className="font-display text-xl font-bold text-navy-900 border-b border-CareBusiness-100 pb-3 flex items-center gap-2">
                                    <Briefcase className="h-5 w-5 text-CareBusiness-500" /> Experience & Employment History
                                </h3>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelClass}>Years of Care Experience</label>
                                        <input
                                            type="number"
                                            min="0"
                                            max="50"
                                            value={yearsExperience}
                                            onChange={(e) => setYearsExperience(parseInt(e.target.value) || 0)}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className={labelClass}>Describe Your Relevant Experience</label>
                                    <textarea
                                        rows={4}
                                        value={experienceDetails}
                                        onChange={(e) => setExperienceDetails(e.target.value)}
                                        className={inputClass + " resize-y"}
                                        placeholder="Summarise your care experience, including types of care provided, client groups supported, and any specialist skills..."
                                    />
                                </div>

                                {/* Employment History */}
                                <div className="border-t border-CareBusiness-100 pt-6">
                                    <h4 className="font-display text-lg font-bold text-navy-900 mb-4">
                                        Employment History
                                        <span className="text-sm font-normal text-navy-400 ml-2">(most recent first)</span>
                                    </h4>

                                    {employmentHistory.map((emp, i) => (
                                        <div key={i} className="mb-6 p-4 bg-CareBusiness-50/50 rounded-xl border border-CareBusiness-100">
                                            <div className="flex justify-between items-center mb-3">
                                                <span className="text-sm font-semibold text-navy-700">Position {i + 1}</span>
                                                {employmentHistory.length > 1 && (
                                                    <button type="button" onClick={() => removeEmployment(i)} className="text-red-400 hover:text-red-600 text-xs flex items-center gap-1">
                                                        <Trash2 className="h-3 w-3" /> Remove
                                                    </button>
                                                )}
                                            </div>
                                            <div className="grid sm:grid-cols-2 gap-4">
                                                <div>
                                                    <label className={labelClass}>Employer</label>
                                                    <input value={emp.employer} onChange={(e) => updateEmployment(i, "employer", e.target.value)} className={inputClass} placeholder="Company / Organisation" />
                                                </div>
                                                <div>
                                                    <label className={labelClass}>Job Title</label>
                                                    <input value={emp.role} onChange={(e) => updateEmployment(i, "role", e.target.value)} className={inputClass} placeholder="Your role" />
                                                </div>
                                                <div>
                                                    <label className={labelClass}>Start Date</label>
                                                    <input type="month" value={emp.startDate} onChange={(e) => updateEmployment(i, "startDate", e.target.value)} className={inputClass} />
                                                </div>
                                                <div>
                                                    <label className={labelClass}>End Date <span className="text-navy-400 font-normal">(or &quot;Present&quot;)</span></label>
                                                    <input type="month" value={emp.endDate} onChange={(e) => updateEmployment(i, "endDate", e.target.value)} className={inputClass} />
                                                </div>
                                                <div className="sm:col-span-2">
                                                    <label className={labelClass}>Key Duties</label>
                                                    <textarea rows={2} value={emp.duties} onChange={(e) => updateEmployment(i, "duties", e.target.value)} className={inputClass + " resize-y"} placeholder="Brief description of your duties..." />
                                                </div>
                                                <div className="sm:col-span-2">
                                                    <label className={labelClass}>Reason for Leaving</label>
                                                    <input value={emp.reasonForLeaving} onChange={(e) => updateEmployment(i, "reasonForLeaving", e.target.value)} className={inputClass} placeholder="e.g. Career progression, contract ended" />
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={addEmployment}
                                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-CareBusiness-600 hover:text-CareBusiness-700"
                                    >
                                        <Plus className="h-4 w-4" /> Add Another Position
                                    </button>
                                </div>

                                {/* References */}
                                <div className="border-t border-CareBusiness-100 pt-6">
                                    <h4 className="font-display text-lg font-bold text-navy-900 mb-2">References</h4>
                                    <p className="text-sm text-navy-500 mb-4">
                                        Please provide at least 2 references. One must be your most recent employer.
                                        References will not be contacted without your consent.
                                    </p>

                                    {references.map((ref, i) => (
                                        <div key={i} className="mb-6 p-4 bg-CareBusiness-50/50 rounded-xl border border-CareBusiness-100">
                                            <div className="flex justify-between items-center mb-3">
                                                <span className="text-sm font-semibold text-navy-700">Reference {i + 1}</span>
                                                {references.length > 2 && (
                                                    <button type="button" onClick={() => removeReference(i)} className="text-red-400 hover:text-red-600 text-xs flex items-center gap-1">
                                                        <Trash2 className="h-3 w-3" /> Remove
                                                    </button>
                                                )}
                                            </div>
                                            <div className="grid sm:grid-cols-2 gap-4">
                                                <div>
                                                    <label className={labelClass}>Full Name</label>
                                                    <input value={ref.name} onChange={(e) => updateReference(i, "name", e.target.value)} className={inputClass} placeholder="Referee's name" />
                                                </div>
                                                <div>
                                                    <label className={labelClass}>Relationship</label>
                                                    <input value={ref.relationship} onChange={(e) => updateReference(i, "relationship", e.target.value)} className={inputClass} placeholder="e.g. Line Manager" />
                                                </div>
                                                <div>
                                                    <label className={labelClass}>Organisation</label>
                                                    <input value={ref.organisation} onChange={(e) => updateReference(i, "organisation", e.target.value)} className={inputClass} placeholder="Company / Organisation" />
                                                </div>
                                                <div>
                                                    <label className={labelClass}>Phone</label>
                                                    <input type="tel" value={ref.phone} onChange={(e) => updateReference(i, "phone", e.target.value)} className={inputClass} placeholder="Contact number" />
                                                </div>
                                                <div>
                                                    <label className={labelClass}>Email</label>
                                                    <input type="email" value={ref.email} onChange={(e) => updateReference(i, "email", e.target.value)} className={inputClass} placeholder="Contact email" />
                                                </div>
                                                <label className="flex items-start gap-3 cursor-pointer mt-8">
                                                    <input type="checkbox" checked={ref.isEmployer} onChange={(e) => updateReference(i, "isEmployer", e.target.checked)} className={checkClass} />
                                                    <span className="text-sm text-navy-700">This is an employer reference</span>
                                                </label>
                                            </div>
                                        </div>
                                    ))}

                                    <button
                                        type="button"
                                        onClick={addReference}
                                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-CareBusiness-600 hover:text-CareBusiness-700"
                                    >
                                        <Plus className="h-4 w-4" /> Add Another Reference
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* ═══════════ STEP 4: Availability ═══════════ */}
                        {step === 4 && (
                            <div className="space-y-6">
                                <h3 className="font-display text-xl font-bold text-navy-900 border-b border-CareBusiness-100 pb-3 flex items-center gap-2">
                                    <Clock className="h-5 w-5 text-CareBusiness-500" /> Availability
                                </h3>

                                <div>
                                    <label className={labelClass}>Available Days <span className="text-red-500">*</span></label>
                                    <div className="flex flex-wrap gap-2">
                                        {DAYS_OF_WEEK.map((day) => (
                                            <button
                                                key={day}
                                                type="button"
                                                onClick={() => toggleDay(day)}
                                                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${availableDays.includes(day)
                                                    ? "bg-CareBusiness-500 text-white border-CareBusiness-500"
                                                    : "bg-white text-navy-600 border-CareBusiness-200 hover:border-CareBusiness-400"
                                                    }`}
                                            >
                                                {day.charAt(0).toUpperCase() + day.slice(1)}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className={labelClass}>Available Shifts <span className="text-red-500">*</span></label>
                                    <div className="flex flex-wrap gap-2">
                                        {SHIFT_TYPES.map((s) => (
                                            <button
                                                key={s.value}
                                                type="button"
                                                onClick={() => toggleShift(s.value)}
                                                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${availableShifts.includes(s.value)
                                                    ? "bg-care-500 text-white border-care-500"
                                                    : "bg-white text-navy-600 border-CareBusiness-200 hover:border-care-400"
                                                    }`}
                                            >
                                                {s.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelClass}>Weekly Hours Preference <span className="text-red-500">*</span></label>
                                        <select value={weeklyHours} onChange={(e) => setWeeklyHours(e.target.value)} className={inputClass}>
                                            <option value="">Select...</option>
                                            {WEEKLY_HOURS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label className={labelClass}>Earliest Start Date</label>
                                        <input type="date" value={earliestStartDate} onChange={(e) => setEarliestStartDate(e.target.value)} className={inputClass} />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ═══════════ STEP 5: Health & Driving ═══════════ */}
                        {step === 5 && (
                            <div className="space-y-6">
                                <h3 className="font-display text-xl font-bold text-navy-900 border-b border-CareBusiness-100 pb-3 flex items-center gap-2">
                                    <Heart className="h-5 w-5 text-CareBusiness-500" /> Health Declaration & Transport
                                </h3>

                                <div className="bg-CareBusiness-50 border border-CareBusiness-200 rounded-xl p-4 text-sm text-navy-700">
                                    <strong>Health declaration:</strong> Under the Equality Act 2010, we only ask about health conditions
                                    that are directly relevant to your ability to perform the essential functions of the role.
                                    This information is treated confidentially.
                                </div>

                                <label className="flex items-start gap-3 cursor-pointer">
                                    <input type="checkbox" checked={fitForRole} onChange={(e) => setFitForRole(e.target.checked)} className={checkClass} />
                                    <span className="text-sm text-navy-700">
                                        I confirm I am physically and mentally fit to carry out the duties of the role I am applying for
                                    </span>
                                </label>

                                <div>
                                    <label className={labelClass}>
                                        Do you have any health conditions relevant to the role?
                                        <span className="text-navy-400 font-normal ml-1">(optional, confidential)</span>
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={healthConditions}
                                        onChange={(e) => setHealthConditions(e.target.value)}
                                        className={inputClass + " resize-y"}
                                        placeholder="Only share conditions that may affect your ability to perform the role or require reasonable adjustments..."
                                    />
                                </div>

                                <div className="border-t border-CareBusiness-100 pt-6">
                                    <h4 className="font-display text-lg font-bold text-navy-900 mb-4">Driving & Transport</h4>
                                    <div className="space-y-3">
                                        <label className="flex items-start gap-3 cursor-pointer">
                                            <input type="checkbox" checked={hasDrivingLicense} onChange={(e) => setHasDrivingLicense(e.target.checked)} className={checkClass} />
                                            <span className="text-sm text-navy-700">I hold a full, clean UK driving licence</span>
                                        </label>
                                        <label className="flex items-start gap-3 cursor-pointer">
                                            <input type="checkbox" checked={hasOwnVehicle} onChange={(e) => setHasOwnVehicle(e.target.checked)} className={checkClass} />
                                            <span className="text-sm text-navy-700">I have access to my own vehicle for work</span>
                                        </label>
                                    </div>
                                </div>

                                {/* Criminal Convictions */}
                                <div className="border-t border-CareBusiness-100 pt-6">
                                    <h4 className="font-display text-lg font-bold text-navy-900 mb-3">Criminal Convictions</h4>
                                    <p className="text-sm text-navy-500 mb-4">
                                        Under the Rehabilitation of Offenders Act 1974 (Exclusions and Exceptions) (Scotland) Order 2013,
                                        positions in care are exempt from the Act. You must declare all convictions, including spent convictions.
                                    </p>
                                    <label className="flex items-start gap-3 cursor-pointer mb-3">
                                        <input type="checkbox" checked={criminalConvictions} onChange={(e) => setCriminalConvictions(e.target.checked)} className={checkClass} />
                                        <span className="text-sm text-navy-700">I have criminal convictions or cautions to declare</span>
                                    </label>
                                    {criminalConvictions && (
                                        <div>
                                            <label className={labelClass}>Please provide details</label>
                                            <textarea
                                                rows={3}
                                                value={convictionDetails}
                                                onChange={(e) => setConvictionDetails(e.target.value)}
                                                className={inputClass + " resize-y"}
                                                placeholder="Having a conviction does not necessarily prevent employment. Each case is considered individually."
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* ═══════════ STEP 6: Documents & Declaration ═══════════ */}
                        {step === 6 && (
                            <div className="space-y-6">
                                <h3 className="font-display text-xl font-bold text-navy-900 border-b border-CareBusiness-100 pb-3 flex items-center gap-2">
                                    <FileText className="h-5 w-5 text-CareBusiness-500" /> Documents & Declaration
                                </h3>

                                {/* Cover Letter */}
                                <div>
                                    <label className={labelClass}>Cover Letter / Supporting Statement</label>
                                    <textarea
                                        rows={5}
                                        value={coverLetter}
                                        onChange={(e) => setCoverLetter(e.target.value)}
                                        className={inputClass + " resize-y"}
                                        placeholder="Tell us why you'd like to join Care Business Group and what makes you a great fit for this role..."
                                    />
                                </div>

                                {/* CV Upload */}
                                <div>
                                    <label className={labelClass}>
                                        Upload CV <span className="text-navy-400 font-normal">(PDF or Word, max 5MB)</span>
                                    </label>
                                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-CareBusiness-300 rounded-xl hover:border-CareBusiness-500 hover:bg-CareBusiness-50/50 transition-all cursor-pointer">
                                        <Upload className="h-8 w-8 text-CareBusiness-400 mb-2" />
                                        <span className="text-sm text-navy-500">
                                            {cvName || "Click to upload your CV"}
                                        </span>
                                        <input
                                            type="file"
                                            accept=".pdf,.doc,.docx"
                                            className="hidden"
                                            onChange={(e) => {
                                                const file = e.target.files?.[0] || null;
                                                setCvFile(file);
                                                setCvName(file?.name || null);
                                            }}
                                        />
                                    </label>
                                </div>

                                {/* GDPR & Declarations */}
                                <div className="border-t border-CareBusiness-100 pt-6 space-y-4">
                                    <h4 className="font-display text-lg font-bold text-navy-900">Data Protection & Declaration</h4>

                                    <div className="bg-CareBusiness-50 border border-CareBusiness-200 rounded-xl p-4 text-sm text-navy-700">
                                        <strong>Data Protection:</strong> Under the UK General Data Protection Regulation (UK GDPR) and
                                        Data Protection Act 2018, we will process your personal data for the purpose of evaluating
                                        your job application. Your data will be stored securely and retained for up to 6 months
                                        after the recruitment process ends, unless you are offered and accept a position.
                                    </div>

                                    <label className="flex items-start gap-3 cursor-pointer">
                                        <input type="checkbox" checked={gdprConsent} onChange={(e) => setGdprConsent(e.target.checked)} className={checkClass} />
                                        <span className="text-sm text-navy-700">
                                            I consent to Care Business Group Ltd processing my personal data for the purpose of
                                            this job application, in accordance with the UK GDPR and Data Protection Act 2018 <span className="text-red-500">*</span>
                                        </span>
                                    </label>

                                    <label className="flex items-start gap-3 cursor-pointer">
                                        <input type="checkbox" checked={dataRetentionConsent} onChange={(e) => setDataRetentionConsent(e.target.checked)} className={checkClass} />
                                        <span className="text-sm text-navy-700">
                                            I consent to my application data being retained for up to 6 months for future vacancies.
                                            I understand I can request deletion at any time by contacting info@carebusiness.com <span className="text-red-500">*</span>
                                        </span>
                                    </label>

                                    <label className="flex items-start gap-3 cursor-pointer">
                                        <input type="checkbox" checked={declarationSigned} onChange={(e) => setDeclarationSigned(e.target.checked)} className={checkClass} />
                                        <span className="text-sm text-navy-700">
                                            I declare that the information provided in this application is true and complete to the best of my knowledge.
                                            I understand that any false statements may result in the withdrawal of an offer or dismissal <span className="text-red-500">*</span>
                                        </span>
                                    </label>
                                </div>
                            </div>
                        )}

                        {/* ── Navigation Buttons ── */}
                        <div className="flex justify-between items-center mt-10 pt-6 border-t border-CareBusiness-100">
                            {step > 0 ? (
                                <button
                                    type="button"
                                    onClick={prevStep}
                                    className="inline-flex items-center gap-2 rounded-xl border-2 border-CareBusiness-300 px-6 py-3 font-semibold text-CareBusiness-700 hover:bg-CareBusiness-50 transition-colors"
                                >
                                    <ArrowLeft className="h-4 w-4" /> Previous
                                </button>
                            ) : (
                                <div />
                            )}

                            {step < STEPS.length - 1 ? (
                                <button
                                    type="button"
                                    onClick={nextStep}
                                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-7 py-3 font-semibold text-white hover:from-CareBusiness-600 hover:to-CareBusiness-700 transition-all shadow-md"
                                >
                                    Next <ArrowRight className="h-4 w-4" />
                                </button>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-care-500 to-care-600 px-7 py-3.5 font-semibold text-white hover:from-care-600 hover:to-care-700 transition-all shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {submitting ? (
                                        <><Loader2 className="h-5 w-5 animate-spin" /> Submitting...</>
                                    ) : (
                                        <><CheckCircle className="h-5 w-5" /> Submit Application</>
                                    )}
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </section>
        </>
    );
}


