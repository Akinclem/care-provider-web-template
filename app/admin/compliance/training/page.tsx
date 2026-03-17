"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GraduationCap, ArrowLeft, Loader2, CheckCircle, AlertTriangle, Save,
} from "lucide-react";
import { motion } from "framer-motion";

interface StaffOption {
  id: string;
  firstName: string;
  lastName: string;
}

const MANDATORY_COURSES = [
  "Moving & Handling",
  "Medication Administration",
  "Infection Control",
  "Food Hygiene",
  "First Aid",
  "Adult Support & Protection",
  "GDPR & Data Protection",
  "Fire Safety",
];

const CATEGORIES = [
  { value: "mandatory", label: "Mandatory" },
  { value: "specialist", label: "Specialist" },
  { value: "cpd", label: "CPD" },
  { value: "induction", label: "Induction" },
];

const STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" },
  { value: "due_soon", label: "Due Soon" },
  { value: "expired", label: "Expired" },
];

export default function AddTrainingRecordPage() {
  const router = useRouter();
  const [staffList, setStaffList] = useState<StaffOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [staffId, setStaffId] = useState("");
  const [courseName, setCourseName] = useState("");
  const [customCourse, setCustomCourse] = useState("");
  const [category, setCategory] = useState("mandatory");
  const [provider, setProvider] = useState("");
  const [certificateRef, setCertificateRef] = useState("");
  const [completedDate, setCompletedDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [status, setStatus] = useState("pending");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    fetch("/api/staff")
      .then((r) => r.json())
      .then((data) => {
        setStaffList(Array.isArray(data) ? data : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const selectedStaff = staffList.find((s) => s.id === staffId);
  const finalCourseName = courseName === "__custom__" ? customCourse : courseName;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!staffId || !finalCourseName || !category) {
      setError("Please fill in all required fields.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/compliance/training", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          staffId,
          staffName: selectedStaff ? `${selectedStaff.firstName} ${selectedStaff.lastName}` : "",
          courseName: finalCourseName,
          category,
          provider: provider || null,
          certificateRef: certificateRef || null,
          completedDate: completedDate || null,
          expiryDate: expiryDate || null,
          status,
          notes: notes || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save");
      }

      setSuccess(true);
      setTimeout(() => router.push("/admin/compliance"), 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save training record.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-navy-950 via-navy-900 to-zenith-900">
        <Loader2 className="h-7 w-7 animate-spin text-zenith-400" />
        <p className="text-navy-300 text-sm">Loading...</p>
      </div>
    );
  }

  return (
    <>
      {/* Page Header */}
      <section className="page-header relative overflow-hidden">
        <div className="absolute inset-0 gradient-mesh pointer-events-none" />
        <div className="absolute -top-20 right-0 w-[600px] h-[600px] bg-peak-500/10 rounded-full blur-3xl animate-pulse-soft pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-[400px] h-[400px] bg-sunset-500/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-sm text-zenith-300 backdrop-blur-sm mb-4">
                <GraduationCap className="h-4 w-4" />
                Training Records
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-bold">
                Add Training{" "}
                <span className="bg-gradient-to-r from-zenith-300 via-care-400 to-gold-300 bg-clip-text text-transparent">
                  Record
                </span>
              </h1>
              <p className="mt-4 text-lg text-navy-200">
                Record a training course completion or enrolment.
              </p>
            </div>
            <Link
              href="/admin/compliance"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 hover:border-white/40 transition-all"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
          <svg viewBox="0 0 1440 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 40L1440 40L1440 20C1440 20 1200 0 720 0C240 0 0 20 0 20L0 40Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* Form */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-2xl border border-green-200 bg-green-50 p-8 text-center"
            >
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
              <p className="text-lg font-semibold text-green-700">Training Record Saved</p>
              <p className="text-sm text-green-600 mt-1">Redirecting back to compliance dashboard...</p>
            </motion.div>
          ) : (
            <motion.form
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-zenith-100 p-8 space-y-6"
            >
              {error && (
                <div className="flex items-center gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {error}
                </div>
              )}

              {/* Staff */}
              <div>
                <label className="block text-sm font-semibold text-navy-700 mb-1.5">Staff Member *</label>
                <select
                  value={staffId}
                  onChange={(e) => setStaffId(e.target.value)}
                  required
                  className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-peak-500/30 focus:border-peak-500 bg-white"
                >
                  <option value="">Select staff member...</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
                  ))}
                </select>
              </div>

              {/* Course */}
              <div>
                <label className="block text-sm font-semibold text-navy-700 mb-1.5">Course Name *</label>
                <select
                  value={courseName}
                  onChange={(e) => setCourseName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-peak-500/30 focus:border-peak-500 bg-white"
                >
                  <option value="">Select course...</option>
                  {MANDATORY_COURSES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                  <option value="__custom__">Other (custom)...</option>
                </select>
                {courseName === "__custom__" && (
                  <input
                    type="text"
                    placeholder="Enter course name"
                    value={customCourse}
                    onChange={(e) => setCustomCourse(e.target.value)}
                    required
                    className="mt-2 w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-peak-500/30 focus:border-peak-500"
                  />
                )}
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-semibold text-navy-700 mb-1.5">Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-peak-500/30 focus:border-peak-500 bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>

              {/* Provider & Certificate Ref */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-navy-700 mb-1.5">Provider</label>
                  <input
                    type="text"
                    placeholder="Training provider"
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-peak-500/30 focus:border-peak-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-navy-700 mb-1.5">Certificate Reference</label>
                  <input
                    type="text"
                    placeholder="Certificate number"
                    value={certificateRef}
                    onChange={(e) => setCertificateRef(e.target.value)}
                    className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-peak-500/30 focus:border-peak-500"
                  />
                </div>
              </div>

              {/* Dates */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-navy-700 mb-1.5">Completed Date</label>
                  <input
                    type="date"
                    value={completedDate}
                    onChange={(e) => setCompletedDate(e.target.value)}
                    className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-peak-500/30 focus:border-peak-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-navy-700 mb-1.5">Expiry Date</label>
                  <input
                    type="date"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-peak-500/30 focus:border-peak-500"
                  />
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-semibold text-navy-700 mb-1.5">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-peak-500/30 focus:border-peak-500 bg-white"
                >
                  {STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-semibold text-navy-700 mb-1.5">Notes</label>
                <textarea
                  rows={3}
                  placeholder="Any additional notes..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-peak-500/30 focus:border-peak-500 resize-none"
                />
              </div>

              {/* Submit */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-peak-500 to-sunset-500 text-white px-6 py-3 text-sm font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {saving ? "Saving..." : "Save Training Record"}
                </button>
                <Link
                  href="/admin/compliance"
                  className="inline-flex items-center gap-2 rounded-xl border border-zenith-200 px-6 py-3 text-sm font-semibold text-navy-600 hover:bg-zenith-50 transition-all"
                >
                  Cancel
                </Link>
              </div>
            </motion.form>
          )}
        </div>
      </section>
    </>
  );
}
