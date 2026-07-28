"use client";

import { useState, useEffect, useRef, KeyboardEvent } from "react";
import {
  Plus, Search, Edit2, Archive, CheckCircle2, XCircle,
  MapPin, Clock, Briefcase, Loader2, ArrowLeft,
  AlertCircle, Save, X, Tag,
} from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { csrfFetch } from "@/lib/client-csrf";

interface JobListing {
  id: string;
  title: string;
  slug: string;
  type: string;
  location: string;
  description: string;
  active: boolean;
  requiresSSSC: boolean;
  preferredQualifications: string; // JSON string stored in DB
  createdAt: string;
}

// ── Converts the DB JSON string ↔ plain string array ──
function parseQuals(raw: string | undefined | null): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
  } catch { /* fall through */ }
  // If it was saved as plain text, treat each line as an item
  return raw.split("\n").map(s => s.trim()).filter(Boolean);
}

function qualsToJson(items: string[]): string {
  return JSON.stringify(items.filter(Boolean));
}

// ── Tag input component ──
function QualificationsInput({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [inputVal, setInputVal] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  function addTag(raw: string) {
    const trimmed = raw.trim().replace(/^,+|,+$/g, "");
    if (!trimmed || value.includes(trimmed)) { setInputVal(""); return; }
    onChange([...value, trimmed]);
    setInputVal("");
  }

  function handleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") { e.preventDefault(); addTag(inputVal); }
    if (e.key === ",") { e.preventDefault(); addTag(inputVal); }
    if (e.key === "Backspace" && inputVal === "" && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  function removeTag(i: number) {
    onChange(value.filter((_, idx) => idx !== i));
  }

  return (
    <div
      className="min-h-[52px] w-full px-3 py-2 rounded-xl border border-navy-100 focus-within:ring-2 focus-within:ring-CareBusiness-500 focus-within:border-transparent transition-all bg-white flex flex-wrap gap-2 cursor-text"
      onClick={() => inputRef.current?.focus()}
    >
      {value.map((tag, i) => (
        <span
          key={i}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-CareBusiness-50 text-CareBusiness-700 text-sm font-semibold border border-CareBusiness-200"
        >
          <Tag className="h-3 w-3 opacity-60" />
          {tag}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); removeTag(i); }}
            className="ml-0.5 hover:text-sunset-600 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      ))}
      <input
        ref={inputRef}
        type="text"
        value={inputVal}
        onChange={e => setInputVal(e.target.value)}
        onKeyDown={handleKey}
        onBlur={() => { if (inputVal.trim()) addTag(inputVal); }}
        className="flex-1 min-w-[160px] outline-none text-sm text-navy-900 bg-transparent py-1"
        placeholder={value.length === 0 ? "Type a qualification and press Enter…" : "Add another…"}
      />
    </div>
  );
}

export default function CareersAdminClient() {
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<Partial<JobListing> | null>(null);
  const [editingQuals, setEditingQuals] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  useEffect(() => { fetchJobs(); }, []);

  function showToast(msg: string, ok = true) {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  }

  async function fetchJobs() {
    try {
      const res = await fetch("/api/admin/careers");
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to fetch");
      setJobs(data);
    } catch {
      setPageError("Failed to load job listings. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function openModal(job?: JobListing) {
    if (job) {
      setEditingJob(job);
      setEditingQuals(parseQuals(job.preferredQualifications));
    } else {
      setEditingJob({
        title: "", slug: "", type: "Full-time",
        location: "Greater Glasgow", description: "",
        active: true, requiresSSSC: false, preferredQualifications: "[]",
      });
      setEditingQuals([]);
    }
    setIsModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editingJob?.title || !editingJob?.slug) return;
    setIsSaving(true);

    const payload = {
      ...editingJob,
      preferredQualifications: qualsToJson(editingQuals),
    };

    try {
      const isEdit = Boolean(editingJob.id);
      const url = isEdit ? `/api/admin/careers/${editingJob.id}` : "/api/admin/careers";
      const res = await csrfFetch(url, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || data?.error) {
        throw new Error(data?.error || "Failed to save");
      }

      await fetchJobs();
      setIsModalOpen(false);
      setEditingJob(null);
      showToast(isEdit ? "Opening updated ✓" : "Opening created ✓");
    } catch (err: any) {
      showToast(err?.message || "Failed to save job listing", false);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleArchive(id: string) {
    if (!confirm("Archive this job listing and hide it from applicants?")) return;
    try {
      const res = await csrfFetch(`/api/admin/careers/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || data?.error) {
        throw new Error(data?.error || "Failed to archive");
      }

      setJobs(prev => prev.map(j => j.id === id ? { ...j, active: false } : j));
      showToast("Opening archived ✓");
    } catch (err: any) {
      showToast(err?.message || "Failed to archive job listing", false);
    }
  }

  async function handleToggleActive(job: JobListing) {
    try {
      const res = await csrfFetch(`/api/admin/careers/${job.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...job, active: !job.active }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data?.error) throw new Error(data?.error || "Failed");
      setJobs(prev => prev.map(j => j.id === job.id ? { ...j, active: !j.active } : j));
      showToast(job.active ? "Hidden from applicants" : "Now visible to applicants");
    } catch {
      showToast("Failed to update status", false);
    }
  }

  const filteredJobs = jobs.filter(job =>
    job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-navy-50/50 pb-20">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 z-[100] flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl text-white font-semibold text-sm ${
              toast.ok ? "bg-green-600" : "bg-sunset-600"
            }`}
          >
            {toast.ok ? <CheckCircle2 className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <section className="bg-navy-900 pt-12 pb-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-CareBusiness-600/10 to-care-600/10 pointer-events-none" />
        <div className="relative mx-auto max-w-7xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 text-CareBusiness-300 hover:text-white transition-colors mb-4 group"
              >
                <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                Back to Dashboard
              </Link>
              <h1 className="font-display text-4xl font-bold text-white mb-2">Manage Career Openings</h1>
              <p className="text-navy-200">Add, edit, or remove job roles for Care Business Group.</p>
            </div>
            <button
              onClick={() => openModal()}
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 text-white font-bold rounded-xl shadow-lg shadow-CareBusiness-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <Plus className="h-5 w-5" />
              Post New Opening
            </button>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 -mt-10 relative z-10">
        <div className="bg-white rounded-3xl shadow-xl border border-navy-100 overflow-hidden">
          {/* Search & Stats */}
          <div className="p-6 border-b border-navy-50 flex flex-col md:flex-row gap-4 items-center justify-between bg-navy-50/30">
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-navy-400" />
              <input
                type="text"
                placeholder="Search jobs by title or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-2xl border border-navy-100 focus:ring-2 focus:ring-CareBusiness-500 focus:border-transparent transition-all"
              />
            </div>
            <div className="flex gap-4 text-sm font-medium text-navy-600">
              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-navy-100">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                <span>{jobs.filter(j => j.active).length} Active</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-navy-100">
                <div className="h-2 w-2 rounded-full bg-navy-300" />
                <span>{jobs.length} Total</span>
              </div>
            </div>
          </div>

          {/* Jobs List */}
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-20 flex flex-col items-center justify-center gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-CareBusiness-500" />
                <p className="text-navy-500">Loading openings...</p>
              </div>
            ) : pageError ? (
              <div className="p-20 flex flex-col items-center justify-center gap-4 text-center">
                <AlertCircle className="h-12 w-12 text-sunset-500" />
                <p className="text-navy-900 font-bold text-xl">{pageError}</p>
                <button onClick={fetchJobs} className="text-CareBusiness-600 font-semibold hover:underline">Try Again</button>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="p-20 text-center">
                <div className="h-20 w-20 bg-navy-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Briefcase className="h-10 w-10 text-navy-200" />
                </div>
                <h3 className="text-xl font-bold text-navy-900 mb-2">No jobs found</h3>
                <p className="text-navy-500">Click "Post New Opening" to add your first role.</p>
              </div>
            ) : (
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-navy-50/50 text-left text-navy-600 text-xs font-bold uppercase tracking-wider">
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Position</th>
                    <th className="px-6 py-4">Details</th>
                    <th className="px-6 py-4">Requirements</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-50">
                  {filteredJobs.map((job) => {
                    const quals = parseQuals(job.preferredQualifications);
                    return (
                      <motion.tr
                        key={job.id}
                        layout
                        className="group hover:bg-navy-50/30 transition-colors"
                      >
                        <td className="px-6 py-5 whitespace-nowrap">
                          <button
                            onClick={() => handleToggleActive(job)}
                            title={job.active ? "Click to hide" : "Click to activate"}
                            className="transition-transform hover:scale-105"
                          >
                            {job.active ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 text-green-700 text-xs font-bold border border-green-100">
                                <CheckCircle2 className="h-3 w-3" /> Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-navy-50 text-navy-500 text-xs font-bold border border-navy-100">
                                <XCircle className="h-3 w-3" /> Hidden
                              </span>
                            )}
                          </button>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex flex-col">
                            <span className="font-bold text-navy-900 text-base">{job.title}</span>
                            <span className="text-navy-400 text-sm font-mono">{job.slug}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-2 text-sm text-navy-600">
                              <MapPin className="h-3.5 w-3.5 text-CareBusiness-500" />
                              {job.location}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-navy-600">
                              <Clock className="h-3.5 w-3.5 text-CareBusiness-500" />
                              {job.type}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex flex-col gap-1">
                            {job.requiresSSSC && (
                              <span className="text-xs font-bold text-care-600">SSSC Required</span>
                            )}
                            {quals.length > 0 ? (
                              <div className="flex flex-wrap gap-1 max-w-[200px]">
                                {quals.slice(0, 2).map((q, i) => (
                                  <span key={i} className="text-xs bg-CareBusiness-50 text-CareBusiness-700 px-2 py-0.5 rounded-full border border-CareBusiness-100">
                                    {q}
                                  </span>
                                ))}
                                {quals.length > 2 && (
                                  <span className="text-xs text-navy-400">+{quals.length - 2} more</span>
                                )}
                              </div>
                            ) : (
                              <span className="text-xs text-navy-400">No quals specified</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => openModal(job)}
                              className="p-2 rounded-lg text-navy-400 hover:text-CareBusiness-600 hover:bg-CareBusiness-50 transition-all"
                              title="Edit"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleArchive(job.id)}
                              className="p-2 rounded-lg text-navy-400 hover:text-sunset-600 hover:bg-sunset-50 transition-all"
                              title="Archive"
                            >
                              <Archive className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>

      {/* Edit/Create Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-navy-50 flex items-center justify-between bg-navy-50/30">
                <h2 className="text-2xl font-display font-bold text-navy-900">
                  {editingJob?.id ? "Edit Opening" : "Create New Opening"}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-navy-100 rounded-full transition-colors">
                  <X className="h-6 w-6 text-navy-400" />
                </button>
              </div>

              <form onSubmit={handleSave} className="overflow-y-auto p-8 space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-navy-700">Job Title</label>
                    <input
                      required
                      type="text"
                      value={editingJob?.title ?? ""}
                      onChange={e => setEditingJob({ ...editingJob!, title: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-navy-100 focus:ring-2 focus:ring-CareBusiness-500 outline-none"
                      placeholder="e.g. Domiciliary Care Assistant"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-navy-700">Slug (URL)</label>
                    <input
                      required
                      type="text"
                      value={editingJob?.slug ?? ""}
                      onChange={e => setEditingJob({ ...editingJob!, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })}
                      className="w-full px-4 py-3 rounded-xl border border-navy-100 focus:ring-2 focus:ring-CareBusiness-500 outline-none font-mono"
                      placeholder="e.g. care-assistant"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-navy-700">Job Type</label>
                    <select
                      value={editingJob?.type ?? "Full-time"}
                      onChange={e => setEditingJob({ ...editingJob!, type: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-navy-100 focus:ring-2 focus:ring-CareBusiness-500 outline-none"
                    >
                      <option>Full-time</option>
                      <option>Part-time</option>
                      <option>Full-time / Part-time / Bank</option>
                      <option>Contract</option>
                      <option>Bank</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-navy-700">Location</label>
                    <input
                      required
                      type="text"
                      value={editingJob?.location ?? ""}
                      onChange={e => setEditingJob({ ...editingJob!, location: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-navy-100 focus:ring-2 focus:ring-CareBusiness-500 outline-none"
                      placeholder="e.g. Greater Glasgow"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-navy-700">Job Description</label>
                  <textarea
                    required
                    rows={6}
                    value={editingJob?.description ?? ""}
                    onChange={e => setEditingJob({ ...editingJob!, description: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-navy-100 focus:ring-2 focus:ring-CareBusiness-500 outline-none font-sans"
                    placeholder="Describe the role, responsibilities, and benefits..."
                  />
                </div>

                <div className="flex flex-wrap gap-6 p-6 bg-navy-50 rounded-2xl">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={editingJob?.active ?? true}
                      onChange={e => setEditingJob({ ...editingJob!, active: e.target.checked })}
                      className="h-5 w-5 rounded border-navy-200 text-CareBusiness-600 focus:ring-CareBusiness-500"
                    />
                    <span className="text-sm font-bold text-navy-700 group-hover:text-navy-900 transition-colors">Visible to Applicants</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={editingJob?.requiresSSSC ?? false}
                      onChange={e => setEditingJob({ ...editingJob!, requiresSSSC: e.target.checked })}
                      className="h-5 w-5 rounded border-navy-200 text-care-600 focus:ring-care-500"
                    />
                    <span className="text-sm font-bold text-navy-700 group-hover:text-navy-900 transition-colors">SSSC Registration Required</span>
                  </label>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-navy-700">Preferred Qualifications</label>
                  <QualificationsInput value={editingQuals} onChange={setEditingQuals} />
                  <p className="text-xs text-navy-400">
                    Type a qualification and press <kbd className="px-1.5 py-0.5 bg-navy-100 rounded text-navy-600 font-mono text-xs">Enter</kbd> or <kbd className="px-1.5 py-0.5 bg-navy-100 rounded text-navy-600 font-mono text-xs">,</kbd> to add it. Click the × to remove.
                  </p>
                </div>

                <div className="pt-4 flex gap-4">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 bg-navy-900 text-white font-bold rounded-2xl hover:bg-navy-800 transition-all disabled:opacity-50"
                  >
                    {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                    {editingJob?.id ? "Update Opening" : "Create Opening"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-6 py-4 border-2 border-navy-100 text-navy-600 font-bold rounded-2xl hover:bg-navy-50 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
