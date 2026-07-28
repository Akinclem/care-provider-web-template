"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Phone, CheckCircle, Send, Loader2, ArrowRight, ClipboardList, Video, Home, Calendar, Clock, MapPin } from "lucide-react";
import { SITE } from "@/lib/constants";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const CARE_FOR_OPTIONS = ["Myself", "Parent", "Spouse / Partner", "Relative", "Friend", "Client / Service User", "Other"];
const URGENCY_OPTIONS = ["Immediate (Within 48 hrs)", "Next 1-2 Weeks", "Planning Ahead (Next 30 days)"];

const EXPECTATIONS = [
  {
    title: "A respectful conversation",
    desc: "We take time to listen properly and understand the individual's situation.",
  },
  {
    title: "Clear guidance",
    desc: "We explain the available support options in a straightforward and practical way.",
  },
  {
    title: "No obligation",
    desc: "The assessment is free and there is no pressure to proceed.",
  },
  {
    title: "A personalised next step",
    desc: "If you choose to move forward, we will outline the most suitable support arrangement for your circumstances.",
  },
];

export default function FreeAssessmentContent() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [assessmentMode, setAssessmentMode] = useState<"IN_PERSON_HOME" | "VIRTUAL_TEAMS">("VIRTUAL_TEAMS");
  const [confirmationData, setConfirmationData] = useState<{
    teamsLink?: string;
    preferredDate?: string;
    modeStr?: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const form = e.currentTarget;
    const dateVal = (form.elements.namedItem("preferredDate") as HTMLInputElement).value;
    const timeVal = (form.elements.namedItem("preferredTime") as HTMLInputElement).value || "11:00";
    
    let preferredDateIso = "";
    if (dateVal) {
      preferredDateIso = new Date(`${dateVal}T${timeVal}:00`).toISOString();
    }

    const data = {
      firstName: (form.elements.namedItem("firstName") as HTMLInputElement).value,
      lastName: (form.elements.namedItem("lastName") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      phone: (form.elements.namedItem("phone") as HTMLInputElement).value,
      postcode: (form.elements.namedItem("postcode") as HTMLInputElement).value,
      recipient: (form.elements.namedItem("recipient") as HTMLSelectElement).value || "Self",
      urgency: (form.elements.namedItem("urgency") as HTMLSelectElement).value || "Immediate",
      assessmentType: assessmentMode,
      preferredDate: preferredDateIso,
      message: (form.elements.namedItem("message") as HTMLTextAreaElement).value,
    };

    try {
      const res = await fetch("/api/free-assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();
      if (res.ok && result.success) {
        setConfirmationData({
          teamsLink: result.teamsLink,
          preferredDate: result.preferredDate,
          modeStr: result.modeStr
        });
        setSubmitted(true);
      } else {
        setError(result.error || "Failed to send assessment request.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Hero */}
      <section className="page-header">
        <div className="relative mx-auto max-w-site px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-sm text-CareBusiness-300 mb-5 backdrop-blur-sm"
          >
            <ClipboardList className="h-4 w-4" />
            Free Care Assessment
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-display text-4xl sm:text-5xl font-bold"
          >
            Book a free, no-obligation care assessment
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-4 text-lg text-navy-200 max-w-2xl mx-auto"
          >
            Choose between an In-Person Home Visit or an Instant Microsoft Teams Consultation. We listen, explain your options, and help you find the right level of support.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-6 flex flex-col sm:flex-row gap-3 justify-center"
          >
            <a
              href="#assessment-form"
              className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-7 py-3.5 font-semibold text-white hover:from-CareBusiness-400 hover:to-CareBusiness-500 transition-all shadow-xl shadow-CareBusiness-500/25"
            >
              Request a Free Assessment <ArrowRight className="h-5 w-5" />
            </a>
            <a
              href={`tel:${SITE.phone.replace(/\s/g, "")}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white/20 px-7 py-3.5 font-semibold text-white hover:bg-white/10 transition-all"
            >
              <Phone className="h-5 w-5" />
              Call {SITE.phone}
            </a>
          </motion.div>
        </div>
      </section>

      {/* Intro */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <ScrollReveal direction="left">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900 mb-4">
                A simple, flexible first step
              </h2>
              <p className="text-navy-600 leading-relaxed">
                We understand that arranging care can feel like a big decision. Our free assessment
                is designed to make the process clearer and more manageable. You can select either a
                <strong> Microsoft Teams video consultation</strong> for immediate family discussion across locations or an <strong>in-person visit</strong> to your home.
              </p>
              <p className="mt-4 text-navy-600 leading-relaxed">
                You do not need to have everything figured out before you contact us. We talk
                through your situation and help you understand all available support options.
              </p>
              <div className="mt-8 p-5 rounded-2xl bg-CareBusiness-50 border border-CareBusiness-200">
                <h3 className="font-display text-lg font-bold text-navy-900 mb-3">What happens during the assessment?</h3>
                <p className="text-sm text-navy-600 leading-relaxed">
                  A member of our care management team will speak with you about the person needing support, their
                  day-to-day routine, required care levels, and preferred times. We will then outline the most appropriate next steps.
                </p>
              </div>
            </ScrollReveal>

            <ScrollReveal direction="right">
              <h3 className="font-display text-xl font-bold text-navy-900 mb-5">What you can expect</h3>
              <div className="space-y-4">
                {EXPECTATIONS.map((item) => (
                  <div key={item.title} className="flex gap-4 group">
                    <div className="h-8 w-8 rounded-full bg-CareBusiness-100 group-hover:bg-CareBusiness-600 flex items-center justify-center shrink-0 transition-colors duration-300 mt-0.5">
                      <CheckCircle className="h-4 w-4 text-CareBusiness-600 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <p className="font-semibold text-navy-900 text-sm">{item.title}</p>
                      <p className="text-sm text-navy-500 mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section id="assessment-form" className="bg-gradient-to-b from-CareBusiness-50/50 to-white py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-10">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
              Request your{" "}
              <span className="bg-gradient-to-r from-CareBusiness-600 to-care-500 bg-clip-text text-transparent">
                free assessment
              </span>
            </h2>
            <p className="mt-4 text-navy-600 text-lg">
              Select your preferred assessment format and scheduling options below.
            </p>
          </ScrollReveal>

          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl border border-CareBusiness-100 text-center"
            >
              <div className="mx-auto h-20 w-20 rounded-full bg-care-100 flex items-center justify-center mb-6">
                <CheckCircle className="h-10 w-10 text-care-600" />
              </div>
              <h3 className="font-display text-3xl font-bold text-navy-900">Assessment Scheduled!</h3>
              <p className="mt-3 text-navy-600 text-base max-w-lg mx-auto">
                Thank you. We have logged your request and sent an automated calendar invitation to your email.
              </p>

              <div className="mt-6 p-6 rounded-2xl bg-navy-50 border border-navy-100 text-left space-y-3">
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-CareBusiness-600 shrink-0" />
                  <div>
                    <p className="text-xs text-navy-500 font-medium">Scheduled Date & Time</p>
                    <p className="text-sm font-bold text-navy-900">
                      {confirmationData?.preferredDate ? new Date(confirmationData.preferredDate).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "Scheduled Date"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {confirmationData?.teamsLink ? <Video className="h-5 w-5 text-blue-600 shrink-0" /> : <Home className="h-5 w-5 text-amber-600 shrink-0" />}
                  <div>
                    <p className="text-xs text-navy-500 font-medium">Assessment Mode</p>
                    <p className="text-sm font-bold text-navy-900">{confirmationData?.modeStr}</p>
                  </div>
                </div>
              </div>

              {confirmationData?.teamsLink && (
                <div className="mt-6 text-center">
                  <a
                    href={confirmationData.teamsLink}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 py-4 font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 transition"
                  >
                    <Video className="h-5 w-5" />
                    Join Microsoft Teams Meeting
                  </a>
                  <p className="text-xs text-navy-400 mt-2">
                    A copy of this meeting link and an attached <code>.ics</code> calendar file have also been sent to your email.
                  </p>
                </div>
              )}
            </motion.div>
          ) : (
            <ScrollReveal>
              <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-3xl p-8 sm:p-10 shadow-lg border border-CareBusiness-100">
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Assessment Mode Selector */}
                <div>
                  <label className="block text-sm font-bold text-navy-900 mb-3">
                    Choose Assessment Mode <span className="text-red-500">*</span>
                  </label>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setAssessmentMode("VIRTUAL_TEAMS")}
                      className={`p-5 rounded-2xl border-2 text-left transition flex items-start gap-4 ${assessmentMode === "VIRTUAL_TEAMS" ? "border-blue-600 bg-blue-50/50 shadow-sm" : "border-navy-200 hover:border-navy-300"}`}
                    >
                      <div className={`p-3 rounded-xl shrink-0 ${assessmentMode === "VIRTUAL_TEAMS" ? "bg-blue-600 text-white" : "bg-navy-100 text-navy-600"}`}>
                        <Video className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="font-bold text-navy-900 text-sm">Virtual Video Consultation</p>
                        <p className="text-xs text-navy-500 mt-1">Instant Microsoft Teams link sent to your email. Great for families connecting across locations.</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setAssessmentMode("IN_PERSON_HOME")}
                      className={`p-5 rounded-2xl border-2 text-left transition flex items-start gap-4 ${assessmentMode === "IN_PERSON_HOME" ? "border-amber-600 bg-amber-50/50 shadow-sm" : "border-navy-200 hover:border-navy-300"}`}
                    >
                      <div className={`p-3 rounded-xl shrink-0 ${assessmentMode === "IN_PERSON_HOME" ? "bg-amber-600 text-white" : "bg-navy-100 text-navy-600"}`}>
                        <Home className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="font-bold text-navy-900 text-sm">In-Person Home Visit</p>
                        <p className="text-xs text-navy-500 mt-1">Our care manager visits your home to assess needs in person.</p>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="firstName" className="block text-sm font-semibold text-navy-700 mb-1.5">
                      First Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="firstName"
                      name="firstName"
                      type="text"
                      required
                      className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 placeholder:text-navy-400 transition"
                      placeholder="Jane"
                    />
                  </div>
                  <div>
                    <label htmlFor="lastName" className="block text-sm font-semibold text-navy-700 mb-1.5">
                      Last Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="lastName"
                      name="lastName"
                      type="text"
                      required
                      className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 placeholder:text-navy-400 transition"
                      placeholder="Smith"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="email" className="block text-sm font-semibold text-navy-700 mb-1.5">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 placeholder:text-navy-400 transition"
                      placeholder="jane@example.com"
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className="block text-sm font-semibold text-navy-700 mb-1.5">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      required
                      className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 placeholder:text-navy-400 transition"
                      placeholder="07xxx xxxxxx"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="recipient" className="block text-sm font-semibold text-navy-700 mb-1.5">
                      Who is the assessment for?
                    </label>
                    <select
                      id="recipient"
                      name="recipient"
                      className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 bg-white transition"
                    >
                      {CARE_FOR_OPTIONS.map((o) => (
                        <option key={o} value={o}>{o}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="urgency" className="block text-sm font-semibold text-navy-700 mb-1.5">
                      Urgency Level
                    </label>
                    <select
                      id="urgency"
                      name="urgency"
                      className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 bg-white transition"
                    >
                      {URGENCY_OPTIONS.map((o) => (
                        <option key={o} value={o}>{o}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-5">
                  <div className="sm:col-span-1">
                    <label htmlFor="postcode" className="block text-sm font-semibold text-navy-700 mb-1.5">
                      Postcode {assessmentMode === "IN_PERSON_HOME" && <span className="text-red-500">*</span>}
                    </label>
                    <input
                      id="postcode"
                      name="postcode"
                      type="text"
                      required={assessmentMode === "IN_PERSON_HOME"}
                      className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 placeholder:text-navy-400 transition"
                      placeholder="G1 1AA"
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <label htmlFor="preferredDate" className="block text-sm font-semibold text-navy-700 mb-1.5">
                      Preferred Date
                    </label>
                    <input
                      id="preferredDate"
                      name="preferredDate"
                      type="date"
                      min={new Date().toISOString().split("T")[0]}
                      className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 bg-white transition"
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <label htmlFor="preferredTime" className="block text-sm font-semibold text-navy-700 mb-1.5">
                      Preferred Time
                    </label>
                    <select
                      id="preferredTime"
                      name="preferredTime"
                      className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 bg-white transition"
                    >
                      <option value="10:00">10:00 AM</option>
                      <option value="11:00">11:00 AM</option>
                      <option value="13:00">1:00 PM</option>
                      <option value="14:30">2:30 PM</option>
                      <option value="16:00">4:00 PM</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="block text-sm font-semibold text-navy-700 mb-1.5">
                    Care Requirements / Message (Optional)
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={3}
                    className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 placeholder:text-navy-400 transition resize-y"
                    placeholder="Briefly mention any specific care needs, conditions, or questions."
                  />
                </div>

                <p className="text-xs text-navy-400 leading-relaxed">
                  By submitting this form, you agree to be contacted by Care Business Group regarding your
                  care assessment. Your information is managed in accordance with our{" "}
                  <Link href="/privacy" className="underline hover:text-CareBusiness-600">Privacy Policy</Link>.
                </p>

                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="w-full btn-shimmer inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-8 py-4 font-semibold text-white hover:from-CareBusiness-600 hover:to-CareBusiness-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Send className="h-5 w-5" />
                  )}
                  {submitting ? "Booking Assessment..." : "Book Care Assessment"}
                </motion.button>
              </form>
            </ScrollReveal>
          )}
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-white py-12 border-t border-CareBusiness-100">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
          <ScrollReveal>
            <h2 className="font-display text-2xl font-bold text-navy-900">Prefer to speak to someone now?</h2>
            <p className="mt-3 text-navy-600">Call our team directly and we will be happy to talk through your care needs.</p>
            <a
              href={`tel:${SITE.phone.replace(/\s/g, "")}`}
              className="mt-6 btn-shimmer inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-8 py-4 font-semibold text-white hover:from-CareBusiness-600 hover:to-CareBusiness-700 transition-all shadow-md hover:shadow-lg"
            >
              <Phone className="h-5 w-5" />
              Call {SITE.phone}
            </a>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
