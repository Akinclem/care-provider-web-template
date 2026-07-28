"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Clock, Send, Shield, Loader2 } from "lucide-react";
import { SITE } from "@/lib/constants";
import { HoneypotField } from "@/components/ui/HoneypotField";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const ENQUIRY_TYPES = [
  "Care for myself",
  "Care for a family member",
  "Career enquiry",
  "General enquiry",
];

export default function ContactClient() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const form = e.currentTarget;
    const data = {
      firstName: (form.elements.namedItem("firstName") as HTMLInputElement).value,
      lastName: (form.elements.namedItem("lastName") as HTMLInputElement).value,
      email: (form.elements.namedItem("email") as HTMLInputElement).value,
      phone: (form.elements.namedItem("phone") as HTMLInputElement).value,
      type: (form.elements.namedItem("type") as HTMLSelectElement).value,
      message: (form.elements.namedItem("message") as HTMLTextAreaElement).value,
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setSubmitted(true);
      } else {
        const result = await res.json();
        setError(result.error || "Failed to send message.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {/* Header */}
      <section className="page-header">
        <div className="relative mx-auto max-w-site px-4 sm:px-6 lg:px-8 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-display text-4xl sm:text-5xl font-bold"
          >
            Contact Us
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-4 text-lg text-navy-200 max-w-2xl mx-auto"
          >
            Whether you need care for yourself or a loved one, or you&apos;re interested in
            joining our team — we&apos;re here to help.
          </motion.p>
        </div>
      </section>

      <section id="assessment-form" className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-5 gap-12">
            {/* Form */}
            <ScrollReveal direction="left" className="lg:col-span-3">
              <h2 className="font-display text-2xl font-bold text-navy-900 mb-6">
                Send Us a Message
              </h2>

              {submitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-2xl bg-CareBusiness-50 border border-CareBusiness-200 p-10 text-center"
                >
                  <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-care-500 to-care-600 text-white flex items-center justify-center mb-5 shadow-lg">
                    <Send className="h-8 w-8" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-navy-900">
                    Thank You!
                  </h3>
                  <p className="mt-2 text-navy-600 text-lg">
                    We&apos;ve received your message and will be in touch within 24 hours.
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
                    >
                      {error}
                    </motion.div>
                  )}
                  <HoneypotField />
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="firstName" className="block text-sm font-semibold text-navy-700 mb-1.5">
                        First Name *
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
                        Last Name *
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
                        Email *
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
                        Phone
                      </label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 placeholder:text-navy-400 transition"
                        placeholder="07xxx xxxxxx"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="type" className="block text-sm font-semibold text-navy-700 mb-1.5">
                      Enquiry Type
                    </label>
                    <select
                      id="type"
                      name="type"
                      className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 bg-white transition"
                    >
                      {ENQUIRY_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-semibold text-navy-700 mb-1.5">
                      Message *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={5}
                      className="w-full rounded-xl input-focus-ring px-4 py-3 text-navy-900 placeholder:text-navy-400 transition resize-y"
                      placeholder="Tell us about your care needs or how we can help..."
                    />
                  </div>

                  <motion.button
                    type="submit"
                    disabled={submitting}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full sm:w-auto btn-shimmer inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-8 py-3.5 font-semibold text-white hover:from-CareBusiness-600 hover:to-CareBusiness-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Send className="h-5 w-5" />
                    )}
                    {submitting ? "Sending..." : "Send Message"}
                  </motion.button>
                </form>
              )}
            </ScrollReveal>

            {/* Contact info sidebar */}
            <ScrollReveal direction="right" className="lg:col-span-2 space-y-6">
              <div className="rounded-2xl bg-CareBusiness-50 border border-CareBusiness-200 p-7">
                <h3 className="font-display text-lg font-bold text-navy-900 mb-5">
                  Get in Touch
                </h3>
                <ul className="space-y-5">
                  {[
                    { icon: Phone, label: "Phone", content: SITE.phoneDisplay, href: `tel:${SITE.phone.replace(/\s/g, "")}` },
                    { icon: Mail, label: "Email", content: SITE.email, href: `mailto:${SITE.email}` },
                    { icon: MapPin, label: "Address", content: SITE.address },
                  ].map((item) => (
                    <li key={item.label} className="flex gap-3 group">
                      <div className="h-10 w-10 rounded-xl bg-CareBusiness-100 group-hover:bg-CareBusiness-600 flex items-center justify-center shrink-0 transition-colors duration-300">
                        <item.icon className="h-5 w-5 text-CareBusiness-600 group-hover:text-white transition-colors" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-navy-900">{item.label}</p>
                        {item.href ? (
                          <a href={item.href} className="text-sm text-CareBusiness-700 hover:underline">
                            {item.content}
                          </a>
                        ) : (
                          <p className="text-sm text-navy-600">{item.content}</p>
                        )}
                      </div>
                    </li>
                  ))}
                  <li className="flex gap-3 group">
                    <div className="h-10 w-10 rounded-xl bg-CareBusiness-100 group-hover:bg-CareBusiness-600 flex items-center justify-center shrink-0 transition-colors duration-300">
                      <Clock className="h-5 w-5 text-CareBusiness-600 group-hover:text-white transition-colors" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-navy-900">Office Hours</p>
                      <p className="text-sm text-navy-600">Mon – Fri: 08:00am – 6:00pm</p>
                      <p className="text-sm text-navy-600">Sat: 10:00am – 4:00pm</p>
                      <p className="text-xs text-navy-400 mt-1">For urgent care enquiries, please call us directly</p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl bg-navy-950 text-white p-7 relative overflow-hidden group">
                <div className="absolute inset-0 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity dot-grid dot-grid-sm" aria-hidden="true" />
                <div className="relative">
                  <div className="flex items-center gap-2 mb-3">
                    <Shield className="h-5 w-5 text-CareBusiness-400" />
                    <h3 className="font-display text-lg font-bold">Need Urgent Care?</h3>
                  </div>
                  <p className="text-sm text-navy-300 mb-5">
                    If you need emergency or same-day care, call us directly and we&apos;ll do
                    our best to arrange support as quickly as possible.
                  </p>
                  <a
                    href={`tel:${SITE.phone.replace(/\s/g, "")}`}
                    className="btn-shimmer inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-6 py-3 font-semibold text-white hover:from-CareBusiness-400 hover:to-CareBusiness-500 transition-all text-sm shadow-lg"
                  >
                    <Phone className="h-4 w-4" />
                    Call Now
                  </a>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>
    </>
  );
}

