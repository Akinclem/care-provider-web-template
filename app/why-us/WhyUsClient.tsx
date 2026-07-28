"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import {
  Shield, Heart, Users, Clock, Award, BookOpen,
  CircleCheck, ArrowRight, Star, Sparkles, Quote,
} from "lucide-react";
import { ScrollReveal, ScrollRevealGroup, ScrollRevealItem } from "@/components/ui/ScrollReveal";

const DIFFERENTIATORS = [
  {
    icon: Shield,
    title: "Care Inspectorate & SSSC Registered",
    desc: "We are fully registered with the Care Inspectorate and our staff are regulated by the Scottish Social Services Council (SSSC). Our services are regularly inspected and graded to ensure the highest standards of safety and quality.",
    gradient: "from-CareBusiness-500 to-CareBusiness-600",
  },
  {
    icon: Users,
    title: "Carefully Matched Carers",
    desc: "We take time to understand your personality, preferences, and needs — then match you with a carer who is the right fit. Continuity matters to us.",
    gradient: "from-care-500 to-care-600",
  },
  {
    icon: BookOpen,
    title: "Ongoing Training & Development",
    desc: "All our carers complete mandatory training plus specialist modules in dementia, complex care, and safeguarding. We invest in our people so they can invest in you.",
    gradient: "from-gold-400 to-sunset-500",
  },
  {
    icon: Clock,
    title: "Flexible & Responsive",
    desc: "Life changes — and so can your care. From adjusting visit times to scaling up support, we adapt quickly to meet your evolving needs.",
    gradient: "from-sunset-500 to-peak-500",
  },
  {
    icon: Heart,
    title: "Truly Person-Centred",
    desc: "No two care plans are the same. We listen, involve you in every decision, and build care around what matters most to you.",
    gradient: "from-peak-500 to-sunset-500",
  },
  {
    icon: Award,
    title: "Transparent & Accountable",
    desc: "No hidden fees, no surprises. We communicate openly with families, provide regular updates, and welcome feedback at every stage.",
    gradient: "from-CareBusiness-600 to-care-500",
  },
];

const PROMISES = [
  "Free, no-obligation care assessment at your home",
  "Fully PVG-checked and professionally trained carers",
  "Named care coordinator for every client",
  "Regular care plan reviews and family updates",
  "24/7 on-call support for emergencies",
  "No long-term contracts — flexible arrangements",
  "Same-carer consistency wherever possible",
  "Transparent pricing with no hidden charges",
];

interface Review {
  id: string;
  reviewerName: string;
  relationship: string;
  rating: number;
  title: string | null;
  content: string;
}

function WhyUsReviewSection() {
  const [review, setReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    fetch("/api/reviews?approved=true")
      .then((r) => r.json())
      .then((data: Review[]) => {
        if (Array.isArray(data) && data.length > 0) {
          setReview(data[0]);
        }
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return null;

  return (
    <section className="relative bg-gradient-to-br from-navy-950 via-CareBusiness-950 to-navy-950 text-white py-16 overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03] dot-grid" aria-hidden="true" />
      <div className="absolute top-0 right-10 w-72 h-72 bg-CareBusiness-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-10 w-64 h-64 bg-care-500/5 rounded-full blur-3xl" />

      <div className="relative mx-auto max-w-site px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          {review ? (
            <div className="text-center max-w-3xl mx-auto">
              <div className="flex justify-center gap-1 text-gold-400 mb-5">
                {[...Array(review.rating)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.92 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: reduceMotion ? 0 : i * 0.05, duration: reduceMotion ? 0 : 0.2 }}
                  >
                    <Star className="h-6 w-6 fill-current" />
                  </motion.div>
                ))}
              </div>
              <Quote className="h-8 w-8 text-CareBusiness-500/40 mx-auto mb-4" />
              <p className="font-display text-2xl sm:text-3xl font-bold max-w-2xl mx-auto text-justify">
                &ldquo;{review.content}&rdquo;
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-CareBusiness-500 to-care-500 flex items-center justify-center text-white font-bold text-sm shadow-lg">
                  {review.reviewerName[0]}
                </div>
                <div className="text-left">
                  <p className="font-semibold text-white text-sm">{review.reviewerName}</p>
                  <p className="text-navy-400 text-xs">{review.relationship}</p>
                </div>
              </div>
              <div className="mt-8">
                <Link
                  href="/reviews"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-CareBusiness-400 hover:text-CareBusiness-300 transition-colors"
                >
                  Read all reviews <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="relative rounded-3xl border border-CareBusiness-500/20 bg-navy-900/60 backdrop-blur-sm overflow-hidden py-16 px-8 text-center max-w-3xl mx-auto">
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-CareBusiness-500/10 via-gold-400/5 to-care-500/10 motion-safe:animate-pulse-soft" />
              <div className="relative">
                <div className="flex justify-center gap-2 mb-6">
                  {[...Array(5)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.92, rotate: reduceMotion ? 0 : -8 }}
                      animate={{ opacity: reduceMotion ? 1 : [0.55, 1, 0.55], scale: 1, rotate: 0 }}
                      transition={{
                        delay: reduceMotion ? 0 : i * 0.08,
                        duration: reduceMotion ? 0 : 1.8,
                        repeat: reduceMotion ? 0 : Infinity,
                        repeatType: "reverse",
                        ease: "easeInOut",
                      }}
                    >
                      <Sparkles className="h-7 w-7 text-gold-400" />
                    </motion.div>
                  ))}
                </div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.23, 1, 0.32, 1] }}
                >
                  <span className="inline-flex items-center gap-2 rounded-full bg-gold-400/15 border border-gold-400/30 px-5 py-2 text-sm font-bold text-gold-300 mb-5 tracking-widest uppercase">
                    <Sparkles className="h-4 w-4" /> Coming Soon
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mt-2">
                    Family Reviews On Their Way
                  </h3>
                  <p className="mt-4 text-navy-300 text-lg max-w-xl mx-auto leading-relaxed">
                    We&apos;re just getting started. As our families share their experiences, their
                    reviews will appear right here. Be the first to leave yours!
                  </p>
                  <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                    <Link
                      href="/reviews"
                      className="btn-shimmer pressable-lift inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-sunset-500 px-7 py-3.5 font-semibold text-navy-950 hover:from-gold-300 hover:to-sunset-400 shadow-lg shadow-gold-400/20"
                    >
                      <Sparkles className="h-5 w-5" />
                      Leave a Review
                    </Link>
                  </div>
                </motion.div>
              </div>
            </div>
          )}
        </ScrollReveal>
      </div>
    </section>
  );
}

export default function WhyUsClient() {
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
            Why Choose Us
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-4 text-lg text-navy-200 max-w-2xl mx-auto"
          >
            Choosing a care provider is one of the most important decisions a family can make.
            Here&apos;s why hundreds of families trust Care Business Group.
          </motion.p>
        </div>
      </section>

      {/* Differentiators */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <ScrollRevealGroup className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" staggerDelay={0.08}>
            {DIFFERENTIATORS.map((d) => (
              <ScrollRevealItem key={d.title}>
                <div className="gradient-border-card rounded-2xl border border-CareBusiness-100 p-7 hover:shadow-lg hover:shadow-CareBusiness-500/5 hover:border-CareBusiness-300 transition-all duration-300 hover:-translate-y-1.5 group">
                  <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${d.gradient} text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300`}>
                    <d.icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-navy-900">{d.title}</h3>
                  <p className="mt-2 text-sm text-navy-500 leading-relaxed">{d.desc}</p>
                </div>
              </ScrollRevealItem>
            ))}
          </ScrollRevealGroup>
        </div>
      </section>

      {/* Our Promise */}
      <section className="bg-gradient-to-b from-CareBusiness-50/50 to-white py-20 sm:py-24">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <ScrollReveal direction="left">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
                Our Promise <span className="bg-gradient-to-r from-CareBusiness-600 to-care-500 bg-clip-text text-transparent">to You</span>
              </h2>
              <p className="mt-4 text-navy-600 text-lg leading-relaxed">
                When you choose Care Business, you&apos;re choosing a partner who cares as deeply
                about your family as you do. Here&apos;s what you can always expect from us.
              </p>
              <Link
                href="/contact"
                className="mt-8 btn-shimmer inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-7 py-3.5 font-semibold text-white hover:from-CareBusiness-600 hover:to-CareBusiness-700 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
              >
                Get Started Today <ArrowRight className="h-5 w-5" />
              </Link>
            </ScrollReveal>
            <ScrollReveal direction="right">
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-CareBusiness-200 glow-hover">
                <ul className="space-y-4">
                  {PROMISES.map((p, i) => (
                    <motion.li
                      key={p}
                      initial={{ opacity: 0, x: -15 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.06 }}
                      className="flex items-start gap-3"
                    >
                      <CircleCheck className="h-5 w-5 text-care-500 shrink-0 mt-0.5" />
                      <span className="text-navy-700">{p}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Regulatory Infographics */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
              Regulated <span className="bg-gradient-to-r from-CareBusiness-600 to-care-500 bg-clip-text text-transparent">&amp; Accountable</span>
            </h2>
            <p className="mt-4 text-navy-600 text-lg max-w-2xl mx-auto">
              As a Scottish care provider, we are regulated by two key bodies that ensure the
              highest standards in social care across Scotland.
            </p>
          </ScrollReveal>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Care Inspectorate */}
            <ScrollReveal direction="left">
              <div className="relative rounded-2xl border border-CareBusiness-200 bg-gradient-to-br from-white to-CareBusiness-50/50 p-8 hover:shadow-lg hover:border-CareBusiness-300 transition-all duration-300 overflow-hidden group">
                <div className="absolute top-0 right-0 w-40 h-40 bg-CareBusiness-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-CareBusiness-500/10 transition-colors" />
                <div className="relative">
                  <Image src="/images/logos/care-inspectorate.svg" alt="Care Inspectorate" width={200} height={67} className="mb-5 rounded-lg" />
                  <h3 className="font-display text-xl font-bold text-navy-900">Care Inspectorate</h3>
                  <p className="mt-1 text-sm font-semibold text-CareBusiness-600">Scotland&apos;s Independent Care Regulator</p>
                  <p className="mt-4 text-navy-600 leading-relaxed">
                    The Care Inspectorate regulates and inspects care services in Scotland to ensure they meet the National Care Standards.
                  </p>
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    {[
                      { label: "Quality of Care & Support", icon: Heart },
                      { label: "Quality of Staffing", icon: Users },
                      { label: "Quality of Management", icon: Award },
                      { label: "Quality of Environment", icon: Shield },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center gap-2 rounded-lg bg-CareBusiness-100/60 p-2.5 hover:bg-CareBusiness-100 transition-colors">
                        <item.icon className="h-4 w-4 text-CareBusiness-600 shrink-0" />
                        <span className="text-xs font-medium text-navy-700">{item.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 flex items-center gap-2 text-sm text-navy-500">
                    <CircleCheck className="h-4 w-4 text-care-500" />
                    <span>Inspected &amp; Graded — Transparent Reports Published</span>
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* SSSC */}
            <ScrollReveal direction="right">
              <div className="relative rounded-2xl border border-care-200 bg-gradient-to-br from-white to-care-50/30 p-8 hover:shadow-lg hover:border-care-300 transition-all duration-300 overflow-hidden group">
                <div className="absolute top-0 right-0 w-40 h-40 bg-care-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-care-500/10 transition-colors" />
                <div className="relative">
                  <Image src="/images/logos/sssc.svg" alt="SSSC - Scottish Social Services Council" width={168} height={67} className="mb-5 rounded-lg" />
                  <h3 className="font-display text-xl font-bold text-navy-900">SSSC</h3>
                  <p className="mt-1 text-sm font-semibold text-care-600">Scottish Social Services Council</p>
                  <p className="mt-4 text-navy-600 leading-relaxed">
                    The SSSC is the regulator for the social service workforce in Scotland. All our care staff are registered with the SSSC.
                  </p>
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    {[
                      { label: "Registered Workforce", icon: Users },
                      { label: "Codes of Practice", icon: BookOpen },
                      { label: "Continuous Learning", icon: Award },
                      { label: "Professional Standards", icon: CircleCheck },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center gap-2 rounded-lg bg-care-500/10 p-2.5 hover:bg-care-500/15 transition-colors">
                        <item.icon className="h-4 w-4 text-care-600 shrink-0" />
                        <span className="text-xs font-medium text-navy-700">{item.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 flex items-center gap-2 text-sm text-navy-500">
                    <CircleCheck className="h-4 w-4 text-care-500" />
                    <span>All Staff SSSC Registered &amp; Compliance Verified</span>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Social proof — live reviews or Coming Soon */}
      <WhyUsReviewSection />
    </>
  );
}

