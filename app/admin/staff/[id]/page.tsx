"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { 
    ArrowLeft, UserCheck, ShieldCheck, FileText, Trash2, CheckCircle2, 
    Clock, AlertTriangle, XCircle, RefreshCw, Edit3, Upload, Download, 
    CheckSquare, ExternalLink, FileSpreadsheet, Plus 
} from "lucide-react";
import { motion } from "framer-motion";

export default function StaffProfilePage() {
    const params = useParams();
    const router = useRouter();
    const staffId = params.id as string;

    const [staff, setStaff] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [user, setUser] = useState<{ id: string; role: string; name: string } | null>(null);
    const [csrfToken, setCsrfToken] = useState("");

    // Modals & Forms State
    const [showEditModal, setShowEditModal] = useState(false);
    const [savingEdit, setSavingEdit] = useState(false);
    const [editForm, setEditForm] = useState<any>({});

    const [showUploadModal, setShowUploadModal] = useState(false);
    const [uploadingDoc, setUploadingDoc] = useState(false);
    const [docFile, setDocFile] = useState<File | null>(null);
    const [docForm, setDocForm] = useState({
        name: "",
        category: "compliance",
        type: "general",
        expiryDate: "",
        notes: "",
    });

    useEffect(() => {
        fetch("/api/auth/csrf")
            .then((res) => res.json())
            .then((data) => setCsrfToken(data.csrfToken || ""))
            .catch(() => setCsrfToken(""));
    }, []);

    const fetchStaff = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetch(`/api/staff/${staffId}`);
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || "Staff profile not found");
            }
            const record = await res.json();
            setStaff(record);
            setEditForm({
                firstName: record.firstName || "",
                lastName: record.lastName || "",
                email: record.email || "",
                phone: record.phone || "",
                address: record.address || "",
                city: record.city || "",
                postcode: record.postcode || "",
                emergencyContact: record.emergencyContact || "",
                niNumber: record.niNumber || "",
                role: record.role || "",
                contractType: record.contractType || "permanent",
                weeklyHours: record.weeklyHours || "",
                startDate: record.startDate || "",
                probationEndDate: record.probationEndDate || "",
                rightToWorkVerified: record.rightToWorkVerified || false,
                rightToWorkType: record.rightToWorkType || "",
                rightToWorkExpiry: record.rightToWorkExpiry || "",
                pvgMember: record.pvgMember || false,
                pvgMembershipNumber: record.pvgMembershipNumber || "",
                pvgVerified: record.pvgVerified || false,
                pvgVerifiedDate: record.pvgVerifiedDate || "",
                ssscRegistered: record.ssscRegistered || false,
                ssscNumber: record.ssscNumber || "",
                ssscVerified: record.ssscVerified || false,
                ssscExpiryDate: record.ssscExpiryDate || "",
                nmcRegistered: record.nmcRegistered || false,
                nmcPinNumber: record.nmcPinNumber || "",
                hasDrivingLicense: record.hasDrivingLicense || false,
                hasOwnVehicle: record.hasOwnVehicle || false,
            });
        } catch (err: any) {
            console.error("Fetch staff profile error:", err);
            setError(err.message || "Failed to load staff profile");
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (newStatus: string) => {
        if (!confirm(`Are you sure you want to change staff status to ${newStatus}?`)) return;
        setUpdatingStatus(true);
        try {
            const res = await fetch(`/api/staff/${staffId}`, {
                method: "PATCH",
                headers: { 
                    "Content-Type": "application/json",
                    ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
                },
                body: JSON.stringify({ status: newStatus }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to update staff status");
            setStaff(data);
            alert(`Staff status successfully updated to ${newStatus}`);
        } catch (err: any) {
            alert("Error: " + err.message);
        } finally {
            setUpdatingStatus(false);
        }
    };

    const handleSaveEdit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSavingEdit(true);
        try {
            const res = await fetch(`/api/staff/${staffId}`, {
                method: "PATCH",
                headers: { 
                    "Content-Type": "application/json",
                    ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
                },
                body: JSON.stringify(editForm),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to save profile changes");
            setStaff(data);
            setShowEditModal(false);
            alert("Staff record and compliance details updated successfully.");
        } catch (err: any) {
            alert("Error saving details: " + err.message);
        } finally {
            setSavingEdit(false);
        }
    };

    const handleDeleteDoc = async (docId: string, docName: string) => {
        if (!confirm(`Are you sure you want to permanently delete "${docName}"? This action cannot be undone.`)) return;
        try {
            const res = await fetch(`/api/staff/${staffId}/documents/${docId}`, {
                method: "DELETE",
                headers: {
                    ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
                },
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to delete document");
            alert("Document permanently deleted.");
            fetchStaff();
        } catch (err: any) {
            alert("Error deleting document: " + err.message);
        }
    };

    const handleUploadDoc = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!docFile) {
            alert("Please select a document file to upload.");
            return;
        }
        setUploadingDoc(true);
        try {
            const body = new FormData();
            body.append("file", docFile);
            body.append("name", docForm.name || docFile.name);
            body.append("category", docForm.category);
            body.append("type", docForm.type);
            if (docForm.expiryDate) body.append("expiryDate", docForm.expiryDate);
            if (docForm.notes) body.append("notes", docForm.notes);

            const res = await fetch(`/api/staff/${staffId}/documents`, {
                method: "POST",
                headers: {
                    ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
                },
                body,
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to upload HR document");

            setShowUploadModal(false);
            setDocFile(null);
            setDocForm({ name: "", category: "compliance", type: "general", expiryDate: "", notes: "" });
            fetchStaff();
            alert("HR document uploaded successfully.");
        } catch (err: any) {
            alert("Upload error: " + err.message);
        } finally {
            setUploadingDoc(false);
        }
    };

    const deleteStaff = async () => {
        if (!confirm("Are you sure you want to permanently delete this staff member's record and all associated data? This action complies with GDPR requests and cannot be undone.")) {
            return;
        }
        setDeleting(true);
        try {
            const res = await fetch(`/api/staff/${staffId}`, { 
                method: "DELETE",
                headers: {
                    ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
                },
            });
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Failed to delete staff record");
            }
            alert("Staff record deleted successfully.");
            router.push("/admin/staff");
        } catch (err: any) {
            alert("Error: " + err.message);
        } finally {
            setDeleting(false);
        }
    };

    useEffect(() => {
        if (staffId) fetchStaff();
    }, [staffId]);

    useEffect(() => {
        fetch("/api/auth/check")
            .then(res => res.json())
            .then(data => {
                if (data?.user) setUser(data.user);
            })
            .catch(() => {});
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
                <div className="text-center space-y-3">
                    <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
                    <p className="text-sm font-semibold text-gray-600">Loading Staff HR Profile...</p>
                </div>
            </div>
        );
    }

    if (error || !staff) {
        return (
            <div className="min-h-screen bg-gray-50 p-6 flex flex-col items-center justify-center text-center">
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 max-w-md w-full space-y-4">
                    <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
                    <h2 className="text-xl font-bold text-gray-900">Staff Profile Not Found</h2>
                    <p className="text-xs text-gray-500">{error || "The requested staff member profile could not be found or has been removed."}</p>
                    <button
                        onClick={() => router.push("/admin/staff")}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2.5 rounded-xl transition"
                    >
                        Back to Staff Directory
                    </button>
                </div>
            </div>
        );
    }

    const STATUS_BADGES: Record<string, { bg: string; text: string; icon: any }> = {
        ONBOARDING: { bg: "bg-blue-100 border-blue-200 text-blue-800", text: "ONBOARDING", icon: Clock },
        ACTIVE: { bg: "bg-green-100 border-green-200 text-green-800", text: "ACTIVE", icon: CheckCircle2 },
        SUSPENDED: { bg: "bg-amber-100 border-amber-200 text-amber-800", text: "SUSPENDED", icon: AlertTriangle },
        TERMINATED: { bg: "bg-red-100 border-red-200 text-red-800", text: "TERMINATED", icon: XCircle },
        RESIGNED: { bg: "bg-gray-100 border-gray-200 text-gray-800", text: "RESIGNED", icon: Clock },
    };

    const currentBadge = STATUS_BADGES[staff.status] || STATUS_BADGES.ONBOARDING;
    const StatusIcon = currentBadge.icon;
    const app = staff.application;
    const latestOffer = app?.offers?.[0];
    const completedReferences = app?.referenceRequests?.filter((r: any) => r.status === "COMPLETED") || [];

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto space-y-6">
                
                {/* Back Button */}
                <button 
                    onClick={() => router.push("/admin/staff")}
                    className="text-xs font-semibold text-gray-500 hover:text-gray-900 flex items-center gap-1.5 transition"
                >
                    <ArrowLeft className="w-4 h-4" /> Back to Staff Directory
                </button>

                {/* Profile Header Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-extrabold text-xl flex items-center justify-center shadow-md">
                                {staff.firstName?.[0]}{staff.lastName?.[0]}
                            </div>
                            <div>
                                <div className="flex items-center gap-3">
                                    <h1 className="text-2xl font-extrabold text-gray-900">
                                        {staff.firstName} {staff.lastName}
                                    </h1>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${currentBadge.bg}`}>
                                        <StatusIcon className="w-3.5 h-3.5" />
                                        {currentBadge.text}
                                    </span>
                                </div>
                                <p className="text-xs font-semibold text-gray-500 mt-1">
                                    {staff.role}  •  Staff ID: <strong className="text-gray-800">{staff.staffNumber}</strong>
                                </p>
                            </div>
                        </div>

                        {/* Status Toggle & Action Controls */}
                        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                            <button
                                onClick={() => setShowEditModal(true)}
                                className="bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition shadow-2xs"
                            >
                                <Edit3 className="w-4 h-4" /> Edit Profile & Compliance
                            </button>

                            <div className="flex items-center gap-2">
                                <label className="text-xs font-bold text-gray-600 shrink-0">Status:</label>
                                <select
                                    value={staff.status}
                                    disabled={updatingStatus}
                                    onChange={(e) => updateStatus(e.target.value)}
                                    className="rounded-xl border border-gray-300 px-3 py-2 text-xs font-bold text-gray-800 bg-white focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
                                >
                                    <option value="ONBOARDING">🔵 ONBOARDING</option>
                                    <option value="ACTIVE">🟢 ACTIVE</option>
                                    <option value="SUSPENDED">🟡 SUSPENDED</option>
                                    <option value="TERMINATED">🔴 TERMINATED</option>
                                    <option value="RESIGNED">⚪ RESIGNED</option>
                                </select>
                            </div>

                            {user?.role === "SUPER_ADMIN" && (
                                <button 
                                    onClick={deleteStaff}
                                    disabled={deleting}
                                    className="bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 font-bold text-xs px-3.5 py-2.5 rounded-xl flex items-center gap-1.5 transition disabled:opacity-50"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    {deleting ? "..." : "Delete"}
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Details Grid */}
                <div className="grid md:grid-cols-2 gap-6">
                    
                    {/* Personal Information */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                            <h2 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider flex items-center gap-2">
                                <UserCheck className="w-4 h-4 text-blue-600" /> Personal Details
                            </h2>
                            <button onClick={() => setShowEditModal(true)} className="text-2xs font-bold text-blue-600 hover:underline">Edit</button>
                        </div>
                        <div className="space-y-2.5 text-xs text-gray-700">
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="font-semibold text-gray-500">Email Address:</span>
                                <span className="font-medium text-gray-900">{staff.email}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="font-semibold text-gray-500">Telephone:</span>
                                <span className="font-medium text-gray-900">{staff.phone}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="font-semibold text-gray-500">Residential Address:</span>
                                <span className="font-medium text-gray-900 text-right">{staff.address}, {staff.city}, {staff.postcode}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="font-semibold text-gray-500">Date of Birth:</span>
                                <span className="font-medium text-gray-900">{staff.dateOfBirth}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="font-semibold text-gray-500">Nationality:</span>
                                <span className="font-medium text-gray-900">{staff.nationality}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="font-semibold text-gray-500">Emergency Contact:</span>
                                <span className="font-medium text-gray-900">{staff.emergencyContact || "Not provided"}</span>
                            </div>
                            <div className="flex justify-between py-1">
                                <span className="font-semibold text-gray-500">NI Number:</span>
                                <span className="font-medium text-gray-900">{staff.niNumber || "Not recorded"}</span>
                            </div>
                        </div>
                    </div>

                    {/* Employment Terms */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                            <h2 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider flex items-center gap-2">
                                <FileText className="w-4 h-4 text-indigo-600" /> Employment Terms
                            </h2>
                            <button onClick={() => setShowEditModal(true)} className="text-2xs font-bold text-blue-600 hover:underline">Edit</button>
                        </div>
                        <div className="space-y-2.5 text-xs text-gray-700">
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="font-semibold text-gray-500">Contract Type:</span>
                                <span className="font-bold text-gray-900 capitalize">{(staff.contractType || "PERMANENT").replace("_", " ")}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="font-semibold text-gray-500">Contracted Hours:</span>
                                <span className="font-medium text-gray-900">{staff.weeklyHours ? `${staff.weeklyHours} hrs/week` : "Flexible / Rotational"}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="font-semibold text-gray-500">Employment Start Date:</span>
                                <span className="font-medium text-gray-900">{staff.startDate ? format(new Date(staff.startDate), 'dd MMM yyyy') : "Pending"}</span>
                            </div>
                            <div className="flex justify-between py-1">
                                <span className="font-semibold text-gray-500">Probation End Date:</span>
                                <span className="font-medium text-gray-900">{staff.probationEndDate || "3 Months from Start"}</span>
                            </div>
                        </div>
                    </div>

                    {/* Compliance & Registration Checks */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                            <h2 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider flex items-center gap-2">
                                <ShieldCheck className="w-4 h-4 text-green-600" /> Compliance & Registration Checks
                            </h2>
                            <button onClick={() => setShowEditModal(true)} className="text-2xs font-bold text-blue-600 hover:underline">Update</button>
                        </div>
                        <div className="space-y-2.5 text-xs text-gray-700">
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="font-semibold text-gray-500">UK Right to Work:</span>
                                <span className={`font-bold ${staff.rightToWorkVerified ? "text-green-700" : "text-amber-600"}`}>
                                    {staff.rightToWorkVerified ? "✓ Verified" : "Pending Verification"} {staff.rightToWorkExpiry ? `(Exp: ${staff.rightToWorkExpiry})` : ""}
                                </span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="font-semibold text-gray-500">PVG Scheme Membership:</span>
                                <span className={`font-bold ${staff.pvgVerified ? "text-green-700" : staff.pvgMember ? "text-amber-600" : "text-gray-500"}`}>
                                    {staff.pvgVerified ? `✓ Verified (${staff.pvgMembershipNumber || "Member"})` : staff.pvgMember ? `Application Pending (${staff.pvgMembershipNumber || "Member"})` : "Not Provided"}
                                </span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="font-semibold text-gray-500">SSSC Registration:</span>
                                <span className={`font-bold ${staff.ssscVerified ? "text-green-700" : staff.ssscRegistered ? "text-amber-600" : "text-gray-500"}`}>
                                    {staff.ssscVerified ? `✓ Verified (${staff.ssscNumber || "Active"})` : staff.ssscRegistered ? `Pending Verification (${staff.ssscNumber || "Pending"})` : "Not Required"}
                                </span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-gray-50">
                                <span className="font-semibold text-gray-500">NMC Nursing PIN:</span>
                                <span className={`font-bold ${staff.nmcRegistered ? "text-green-700" : "text-gray-500"}`}>
                                    {staff.nmcRegistered ? `✓ ${staff.nmcPinNumber || "Registered"}` : "N/A"}
                                </span>
                            </div>
                            <div className="flex justify-between py-1">
                                <span className="font-semibold text-gray-500">Driving & Vehicle:</span>
                                <span className="font-medium text-gray-900">
                                    {staff.hasDrivingLicense ? "✓ Full Driving License" : "No License"} {staff.hasOwnVehicle ? "(Own Car)" : ""}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Recruitment & Signed Offer / References Documents Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                            <h2 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider flex items-center gap-2">
                                <FileSpreadsheet className="w-4 h-4 text-purple-600" /> Signed Offer & References
                            </h2>
                        </div>
                        
                        <div className="space-y-3 text-xs">
                            {/* Signed Offer PDF */}
                            {staff.applicationId && (
                                <div className="bg-purple-50/50 p-3.5 rounded-xl border border-purple-100 flex items-center justify-between">
                                    <div>
                                        <p className="font-bold text-gray-900 flex items-center gap-1.5">
                                            <FileText className="w-4 h-4 text-purple-600" />
                                            Signed Employment Offer Letter PDF
                                        </p>
                                        <p className="text-2xs text-gray-500 mt-0.5">
                                            {latestOffer?.status === "ACCEPTED" ? "✓ Formally Accepted & Signed by Candidate" : "Issued Offer Letter"}
                                        </p>
                                    </div>
                                    <a
                                        href={`/api/admin/applications/${staff.applicationId}/offers/latest/download-pdf`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-2xs px-3 py-2 rounded-lg flex items-center gap-1 transition"
                                    >
                                        <Download className="w-3.5 h-3.5" /> Download PDF
                                    </a>
                                </div>
                            )}

                            {/* Completed References */}
                            {completedReferences.length > 0 ? (
                                <div className="space-y-2">
                                    <p className="font-bold text-gray-700 text-2xs uppercase tracking-wider">Submitted References ({completedReferences.length}):</p>
                                    {completedReferences.map((ref: any) => (
                                        <div key={ref.id} className="bg-gray-50 p-3.5 rounded-xl border border-gray-100 flex items-center justify-between gap-3">
                                            <div className="min-w-0 flex-1">
                                                <p className="font-bold text-gray-900 truncate" title={`${ref.refereeName || ref.name} (${ref.refereeOrg || ref.organisation || "Referee"})`}>
                                                    {ref.refereeName || ref.name} <span className="font-semibold text-gray-500">({ref.refereeOrg || ref.organisation || "Referee"})</span>
                                                </p>
                                                <p className="text-2xs text-gray-500 mt-0.5">
                                                    {ref.refereeRelation || ref.relationship || "Employer"} • Status: <span className="font-bold text-green-700">Verified ✓</span>
                                                </p>
                                            </div>
                                            <a
                                                href={`/api/admin/references/${ref.id}/download-pdf`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="shrink-0 whitespace-nowrap bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 font-bold text-2xs px-3 py-2 rounded-lg flex items-center gap-1.5 transition shadow-2xs"
                                            >
                                                <Download className="w-3.5 h-3.5 text-purple-600" /> Ref PDF
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 text-gray-500 text-2xs">
                                    No completed reference reports attached.
                                </div>
                            )}

                            {/* Application CV & Full Pack */}
                            {staff.applicationId && (
                                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                                    <a
                                        href={`/api/admin/applications/${staff.applicationId}/cv`}
                                        download={`${staff.firstName}_${staff.lastName}_Candidate_CV.pdf`}
                                        className="flex-1 bg-white border border-gray-200 text-gray-800 hover:bg-gray-50 font-bold text-2xs py-2 px-3 rounded-lg text-center flex items-center justify-center gap-1.5 transition"
                                    >
                                        <Download className="w-3.5 h-3.5 text-blue-600" /> Candidate Application CV (.pdf)
                                    </a>
                                    <a
                                        href={`/api/admin/applications/${staff.applicationId}/download-all`}
                                        download={`${staff.firstName}_${staff.lastName}_Full_Compliance_Pack.zip`}
                                        className="flex-1 bg-white border border-gray-200 text-gray-800 hover:bg-gray-50 font-bold text-2xs py-2 px-3 rounded-lg text-center flex items-center justify-center gap-1.5 transition"
                                    >
                                        <Download className="w-3.5 h-3.5 text-green-600" /> Full Compliance Pack (.zip)
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* HR Documents Vault */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-4 md:col-span-2">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                            <div>
                                <h2 className="text-sm font-extrabold text-navy-900 uppercase tracking-wider flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-purple-600" /> HR Documents Vault
                                </h2>
                                <p className="text-2xs text-gray-500 mt-0.5">
                                    Upload & store official PVG certificates, SSSC proofs, passport/visa scans, contracts, and training files.
                                </p>
                            </div>
                            <button
                                onClick={() => setShowUploadModal(true)}
                                className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-2xs transition"
                            >
                                <Plus className="w-4 h-4" /> Upload Document
                            </button>
                        </div>

                        {staff.documents && staff.documents.length > 0 ? (
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                                {staff.documents.map((doc: any) => (
                                    <div key={doc.id} className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col justify-between space-y-2">
                                        <div>
                                            <div className="flex justify-between items-start gap-2">
                                                <p className="font-bold text-gray-900 line-clamp-1">{doc.name}</p>
                                                <span className="bg-purple-100 text-purple-800 text-2xs font-bold px-2 py-0.5 rounded-md shrink-0 uppercase">
                                                    {doc.category || "compliance"}
                                                </span>
                                            </div>
                                            <p className="text-2xs text-gray-500 mt-1">{doc.fileName}</p>
                                            {doc.expiryDate && (
                                                <p className="text-2xs text-amber-700 font-semibold mt-1">Expiry Date: {doc.expiryDate}</p>
                                            )}
                                        </div>

                                        <div className="flex items-center justify-between pt-2 border-t border-gray-200/60">
                                            <span className="text-2xs text-gray-400">
                                                {doc.createdAt ? format(new Date(doc.createdAt), 'dd MMM yyyy') : ""}
                                            </span>
                                            <div className="flex items-center gap-1.5">
                                                <a
                                                    href={`/api/staff/${staff.id}/documents/${doc.id}/download`}
                                                    download
                                                    className="bg-white border border-gray-200 text-gray-800 hover:bg-gray-100 font-bold text-2xs px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition"
                                                >
                                                    <Download className="w-3 h-3 text-purple-600" /> Download
                                                </a>
                                                <button
                                                    onClick={() => handleDeleteDoc(doc.id, doc.name)}
                                                    className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold text-2xs px-2 py-1.5 rounded-lg flex items-center gap-1 transition"
                                                    title="Permanently Delete Document"
                                                >
                                                    <Trash2 className="w-3 h-3 text-red-600" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 bg-gray-50/50 rounded-xl border border-dashed border-gray-200 space-y-2">
                                <Upload className="w-8 h-8 text-gray-400 mx-auto" />
                                <p className="text-xs font-semibold text-gray-600">No HR documents uploaded yet.</p>
                                <p className="text-2xs text-gray-400">Click "Upload Document" above to attach PVG, SSSC, or passport proofs for this staff member.</p>
                            </div>
                        )}
                    </div>

                </div>

            </div>

            {/* Edit Profile & Compliance Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 my-8">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                            <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                                <Edit3 className="w-5 h-5 text-blue-600" />
                                Edit Staff Record & Compliance Checks
                            </h3>
                            <button onClick={() => setShowEditModal(false)} className="text-gray-400 hover:text-gray-600 text-lg font-bold">×</button>
                        </div>

                        <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
                            
                            {/* Personal */}
                            <div className="space-y-2">
                                <h4 className="font-bold text-gray-800 border-b pb-1">Personal Info & Emergency Contact</h4>
                                <div className="grid sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-gray-600 font-semibold mb-1">First Name</label>
                                        <input type="text" value={editForm.firstName} onChange={(e) => setEditForm({...editForm, firstName: e.target.value})} className="w-full border rounded-lg px-3 py-2" required />
                                    </div>
                                    <div>
                                        <label className="block text-gray-600 font-semibold mb-1">Last Name</label>
                                        <input type="text" value={editForm.lastName} onChange={(e) => setEditForm({...editForm, lastName: e.target.value})} className="w-full border rounded-lg px-3 py-2" required />
                                    </div>
                                    <div>
                                        <label className="block text-gray-600 font-semibold mb-1">Email</label>
                                        <input type="email" value={editForm.email} onChange={(e) => setEditForm({...editForm, email: e.target.value})} className="w-full border rounded-lg px-3 py-2" required />
                                    </div>
                                    <div>
                                        <label className="block text-gray-600 font-semibold mb-1">Phone</label>
                                        <input type="text" value={editForm.phone} onChange={(e) => setEditForm({...editForm, phone: e.target.value})} className="w-full border rounded-lg px-3 py-2" />
                                    </div>
                                    <div>
                                        <label className="block text-gray-600 font-semibold mb-1">Emergency Contact</label>
                                        <input type="text" value={editForm.emergencyContact} onChange={(e) => setEditForm({...editForm, emergencyContact: e.target.value})} placeholder="Next of Kin Name & Phone" className="w-full border rounded-lg px-3 py-2" />
                                    </div>
                                    <div>
                                        <label className="block text-gray-600 font-semibold mb-1">NI Number</label>
                                        <input type="text" value={editForm.niNumber} onChange={(e) => setEditForm({...editForm, niNumber: e.target.value})} placeholder="QQ 12 34 56 A" className="w-full border rounded-lg px-3 py-2" />
                                    </div>
                                </div>
                            </div>

                            {/* Compliance Verifications */}
                            <div className="space-y-2">
                                <h4 className="font-bold text-gray-800 border-b pb-1">Compliance, PVG & SSSC Checks</h4>
                                <div className="grid sm:grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <label className="flex items-center gap-2 font-bold text-gray-800 cursor-pointer">
                                            <input type="checkbox" checked={editForm.pvgMember} onChange={(e) => setEditForm({...editForm, pvgMember: e.target.checked})} />
                                            PVG Scheme Member
                                        </label>
                                        <input type="text" placeholder="PVG Membership Number" value={editForm.pvgMembershipNumber} onChange={(e) => setEditForm({...editForm, pvgMembershipNumber: e.target.value})} className="w-full border rounded-lg px-3 py-1.5" />
                                        <label className="flex items-center gap-2 text-2xs text-green-700 font-bold cursor-pointer pt-1">
                                            <input type="checkbox" checked={editForm.pvgVerified} onChange={(e) => setEditForm({...editForm, pvgVerified: e.target.checked})} />
                                            PVG Verified by Admin
                                        </label>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="flex items-center gap-2 font-bold text-gray-800 cursor-pointer">
                                            <input type="checkbox" checked={editForm.ssscRegistered} onChange={(e) => setEditForm({...editForm, ssscRegistered: e.target.checked})} />
                                            SSSC Registered
                                        </label>
                                        <input type="text" placeholder="SSSC Registration Number" value={editForm.ssscNumber} onChange={(e) => setEditForm({...editForm, ssscNumber: e.target.value})} className="w-full border rounded-lg px-3 py-1.5" />
                                        <label className="flex items-center gap-2 text-2xs text-green-700 font-bold cursor-pointer pt-1">
                                            <input type="checkbox" checked={editForm.ssscVerified} onChange={(e) => setEditForm({...editForm, ssscVerified: e.target.checked})} />
                                            SSSC Verified by Admin
                                        </label>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="flex items-center gap-2 font-bold text-gray-800 cursor-pointer">
                                            <input type="checkbox" checked={editForm.rightToWorkVerified} onChange={(e) => setEditForm({...editForm, rightToWorkVerified: e.target.checked})} />
                                            UK Right to Work Verified
                                        </label>
                                        <input type="text" placeholder="RTW Expiry Date (e.g. 2028-12-31)" value={editForm.rightToWorkExpiry} onChange={(e) => setEditForm({...editForm, rightToWorkExpiry: e.target.value})} className="w-full border rounded-lg px-3 py-1.5" />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="flex items-center gap-2 font-bold text-gray-800 cursor-pointer">
                                            <input type="checkbox" checked={editForm.nmcRegistered} onChange={(e) => setEditForm({...editForm, nmcRegistered: e.target.checked})} />
                                            NMC Registered (Nurse)
                                        </label>
                                        <input type="text" placeholder="NMC PIN Number" value={editForm.nmcPinNumber} onChange={(e) => setEditForm({...editForm, nmcPinNumber: e.target.value})} className="w-full border rounded-lg px-3 py-1.5" />
                                    </div>
                                </div>
                            </div>

                            {/* Employment Terms */}
                            <div className="space-y-2">
                                <h4 className="font-bold text-gray-800 border-b pb-1">Employment Terms</h4>
                                <div className="grid sm:grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-gray-600 font-semibold mb-1">Contract Type</label>
                                        <select value={editForm.contractType} onChange={(e) => setEditForm({...editForm, contractType: e.target.value})} className="w-full border rounded-lg px-3 py-2">
                                            <option value="permanent">Permanent</option>
                                            <option value="fixed_term">Fixed Term</option>
                                            <option value="zero_hours">Zero Hours</option>
                                            <option value="bank">Bank Staff</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-gray-600 font-semibold mb-1">Weekly Hours</label>
                                        <input type="text" value={editForm.weeklyHours} onChange={(e) => setEditForm({...editForm, weeklyHours: e.target.value})} placeholder="37.5" className="w-full border rounded-lg px-3 py-2" />
                                    </div>
                                    <div>
                                        <label className="block text-gray-600 font-semibold mb-1">Start Date</label>
                                        <input type="date" value={editForm.startDate} onChange={(e) => setEditForm({...editForm, startDate: e.target.value})} className="w-full border rounded-lg px-3 py-2" />
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-xl font-bold hover:bg-gray-200 transition">
                                    Cancel
                                </button>
                                <button type="submit" disabled={savingEdit} className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl font-bold hover:bg-blue-700 transition disabled:opacity-50 flex items-center justify-center gap-1.5">
                                    {savingEdit ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Save Changes"}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}

            {/* Upload HR Document Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                            <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                                <Upload className="w-5 h-5 text-purple-600" />
                                Upload HR Document
                            </h3>
                            <button onClick={() => setShowUploadModal(false)} className="text-gray-400 hover:text-gray-600 text-lg font-bold">×</button>
                        </div>

                        <form onSubmit={handleUploadDoc} className="space-y-4 text-xs">
                            <div>
                                <label className="block font-semibold text-gray-700 mb-1">Select File (.pdf, .docx)</label>
                                <input
                                    type="file"
                                    required
                                    onChange={(e) => {
                                        const file = e.target.files?.[0] || null;
                                        setDocFile(file);
                                        if (file && !docForm.name) {
                                            setDocForm({ ...docForm, name: file.name.replace(/\.[^/.]+$/, "") });
                                        }
                                    }}
                                    className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-gray-700 mb-1">Document Display Title</label>
                                <input
                                    type="text"
                                    required
                                    value={docForm.name}
                                    onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
                                    placeholder="e.g. PVG Membership Certificate"
                                    className="w-full border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold text-gray-700 mb-1">Category</label>
                                <select
                                    value={docForm.category}
                                    onChange={(e) => setDocForm({ ...docForm, category: e.target.value })}
                                    className="w-full border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500"
                                >
                                    <option value="compliance">Compliance (PVG, SSSC, RTW)</option>
                                    <option value="recruitment">Recruitment & Contract</option>
                                    <option value="onboarding">Onboarding Checklist</option>
                                    <option value="training">Training & Certification</option>
                                    <option value="supervision">Supervision & Review</option>
                                    <option value="other">Other HR Record</option>
                                </select>
                            </div>

                            <div>
                                <label className="block font-semibold text-gray-700 mb-1">Expiry Date (Optional)</label>
                                <input
                                    type="date"
                                    value={docForm.expiryDate}
                                    onChange={(e) => setDocForm({ ...docForm, expiryDate: e.target.value })}
                                    className="w-full border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-purple-500"
                                />
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowUploadModal(false)} className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-xl font-bold hover:bg-gray-200 transition">
                                    Cancel
                                </button>
                                <button type="submit" disabled={uploadingDoc} className="flex-1 bg-purple-600 text-white py-2.5 rounded-xl font-bold hover:bg-purple-700 transition disabled:opacity-50 flex items-center justify-center gap-1.5">
                                    {uploadingDoc ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Upload Document"}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}

        </div>
    );
}
