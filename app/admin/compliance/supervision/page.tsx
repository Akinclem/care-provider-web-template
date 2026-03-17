"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar, ArrowLeft, Loader2, CheckCircle, AlertTriangle, Save,
  Plus, Trash2,
} from "lucide-react";
import { motion } from "framer-motion";

interface StaffOption {
  id: string;
  firstName: string;
  lastName: string;
}

interface ActionPoint {
  action: string;
  responsible: string;
  dueDate: string;
  completed: boolean;
}

const SUPERVISION_TYPES = [
  { value: "regular", label: "Regular" },
  { value: "probation", label: "Probation" },
  { value: "performance", label: "Performance" },
  { value: "return_to_work", label: "Return to Work" },
];

function addWeeks(date: string, weeks: number): string {
  const d = new Date(date);
  d.setDate(d.getDate() + weeks * 7);
  return d.toISOString().split("T")[0];
}

export default function ScheduleSupervisionPage() {
  const router = useRouter();
  const [staffList, setStaffList] = useState<StaffOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const [staffId, setStaffId] = useState("");
  const [supervisorName, setSupervisorName] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [completedDate, setCompletedDate] = useState("");
  const [type, setType] = useState("regular");
  const [status, setStatus] = useState("scheduled");
  const [notes, setNotes] = useState("");
  const [nextDueDate, setNextDueDate] = useState("");
  const [actionPoints, setActionPoints] = useState<ActionPoint[]>([]);

  useEffect(() => {
    fetch("/api/staff")
      .then((r) => r.json())
      .then((data) => setStaffList(Array.isArray(data) ? data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Auto-suggest next due date when completed date changes
  useEffect(() => {
    if (completedDate && !nextDueDate) {
      setNextDueDate(addWeeks(completedDate, 6));
    }
  }, [completedDate, nextDueDate]);

  const selectedStaff = staffList.find((s) => s.id === staffId);

  function addActionPoint() {
    setActionPoints([...actionPoints, { action: "", responsible: "", dueDate: "", completed: false }]);
  }

  function removeActionPoint(idx: number) {
    setActionPoints(actionPoints.filter((_, i) => i !== idx));
  }

  function updateActionPoint(idx: number, field: keyof ActionPoint, value: string | boolean) {
    const updated = [...actionPoints];
    updated[idx] = { ...updated[idx], [field]: value };
    setActionPoints(updated);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!staffId || !supervisorName || !scheduledDate) {
      setError("Please fill in all required fields.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/compliance/supervision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          staffId,
          staffName: selectedStaff ? `${selectedStaff.firstName} ${selectedStaff.lastName}` : "",
          supervisorName,
          scheduledDate,
          completedDate: completedDate || null,
          type,
          status,
          notes: notes || null,
          actionPoints: actionPoints.length > 0 ? actionPoints : null,
          nextDueDate: nextDueDate || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save");
      }

      setSuccess(true);
      setTimeout(() => router.push("/admin/compliance"), 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save supervision record.");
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
        <div className="absolute -top-20 right-0 w-[600px] h-[600px] bg-gold-400/10 rounded-full blur-3xl animate-pulse-soft pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-[400px] h-[400px] bg-sunset-500/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-sm text-zenith-300 backdrop-blur-sm mb-4">
                <Calendar className="h-4 w-4" />
                Supervisions
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-bold">
                Schedule{" "}
                <span className="bg-gradient-to-r from-zenith-300 via-care-400 to-gold-300 bg-clip-text text-transparent">
                  Supervision
                </span>
              </h1>
              <p className="mt-4 text-lg text-navy-200">
                Schedule or record a staff supervision session.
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
              <p className="text-lg font-semibold text-green-700">Supervision Record Saved</p>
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
                  className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-gold-400/30 focus:border-gold-400 bg-white"
                >
                  <option value="">Select staff member...</option>
                  {staffList.map((s) => (
                    <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
                  ))}
                </select>
              </div>

              {/* Supervisor */}
              <div>
                <label className="block text-sm font-semibold text-navy-700 mb-1.5">Supervisor Name *</label>
                <input
                  type="text"
                  placeholder="Name of supervisor"
                  value={supervisorName}
                  onChange={(e) => setSupervisorName(e.target.value)}
                  required
                  className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-gold-400/30 focus:border-gold-400"
                />
              </div>

              {/* Dates */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-navy-700 mb-1.5">Scheduled Date *</label>
                  <input
                    type="date"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    required
                    className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-gold-400/30 focus:border-gold-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-navy-700 mb-1.5">Completed Date</label>
                  <input
                    type="date"
                    value={completedDate}
                    onChange={(e) => setCompletedDate(e.target.value)}
                    className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-gold-400/30 focus:border-gold-400"
                  />
                </div>
              </div>

              {/* Type & Status */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-navy-700 mb-1.5">Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-gold-400/30 focus:border-gold-400 bg-white"
                  >
                    {SUPERVISION_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-navy-700 mb-1.5">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-gold-400/30 focus:border-gold-400 bg-white"
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="missed">Missed</option>
                    <option value="rescheduled">Rescheduled</option>
                  </select>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-semibold text-navy-700 mb-1.5">Notes</label>
                <textarea
                  rows={4}
                  placeholder="Supervision notes / minutes..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-gold-400/30 focus:border-gold-400 resize-none"
                />
              </div>

              {/* Action Points */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-semibold text-navy-700">Action Points</label>
                  <button
                    type="button"
                    onClick={addActionPoint}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-peak-600 hover:text-peak-700"
                  >
                    <Plus className="h-4 w-4" />
                    Add Action
                  </button>
                </div>
                {actionPoints.length === 0 && (
                  <p className="text-sm text-navy-400">No action points added yet.</p>
                )}
                {actionPoints.map((ap, idx) => (
                  <div key={idx} className="rounded-xl border border-zenith-200 p-4 mb-3 space-y-3">
                    <div className="flex items-start justify-between">
                      <span className="text-xs font-semibold text-navy-500">Action #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => removeActionPoint(idx)}
                        className="text-red-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Action description"
                      value={ap.action}
                      onChange={(e) => updateActionPoint(idx, "action", e.target.value)}
                      className="w-full rounded-lg border border-zenith-200 py-2 px-3 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
                    />
                    <div className="grid sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Responsible person"
                        value={ap.responsible}
                        onChange={(e) => updateActionPoint(idx, "responsible", e.target.value)}
                        className="w-full rounded-lg border border-zenith-200 py-2 px-3 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
                      />
                      <input
                        type="date"
                        value={ap.dueDate}
                        onChange={(e) => updateActionPoint(idx, "dueDate", e.target.value)}
                        className="w-full rounded-lg border border-zenith-200 py-2 px-3 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-gold-400/30"
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Next Due Date */}
              <div>
                <label className="block text-sm font-semibold text-navy-700 mb-1.5">
                  Next Supervision Due Date
                  {completedDate && (
                    <span className="font-normal text-navy-400 ml-2">(auto-suggested: 6 weeks from completion)</span>
                  )}
                </label>
                <input
                  type="date"
                  value={nextDueDate}
                  onChange={(e) => setNextDueDate(e.target.value)}
                  className="w-full rounded-xl border border-zenith-200 py-2.5 px-4 text-sm text-navy-800 focus:outline-none focus:ring-2 focus:ring-gold-400/30 focus:border-gold-400"
                />
              </div>

              {/* Submit */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-sunset-500 text-white px-6 py-3 text-sm font-semibold hover:shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {saving ? "Saving..." : "Save Supervision"}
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
