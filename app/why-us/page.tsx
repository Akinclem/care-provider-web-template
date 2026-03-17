"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Shield, Heart, Users, Clock, Award, BookOpen,
  CircleCheck, ArrowRight, Star,
} from "lucide-react";
import { ScrollReveal, ScrollRevealGroup, ScrollRevealItem } from "@/components/ui/ScrollReveal";

const DIFFERENTIATORS = [
  {
    icon: Shield,
    title: "Care Inspectorate & SSSC Registered",
    desc: "We are fully registered with the Care Inspectorate and our staff are regulated by the Scottish Social Services Council (SSSC). Our services are regularly inspected and graded to ensure the highest standards of safety and quality.",
    gradient: "from-zenith-500 to-zenith-600",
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
    gradient: "from-zenith-600 to-care-500",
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

export default function WhyUsPage() {
  return (
    <>
      {/* Header */}
      <section className="page-header">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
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
            Here&apos;s why hundreds of families trust Zenith Assure.
          </motion.p>
        </div>
      </section>

      {/* Differentiators */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollRevealGroup className="grid md:grid-cols-2 lg:grid-cols-3 gap-6" staggerDelay={0.08}>
            {DIFFERENTIATORS.map((d) => (
              <ScrollRevealItem key={d.title}>
                <div className="gradient-border-card rounded-2xl border border-zenith-100 p-7 hover:shadow-lg hover:shadow-zenith-500/5 hover:border-zenith-300 transition-all duration-300 hover:-translate-y-1.5 group">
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
      <section className="bg-gradient-to-b from-zenith-50/50 to-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <ScrollReveal direction="left">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
                Our Promise <span className="bg-gradient-to-r from-zenith-600 to-care-500 bg-clip-text text-transparent">to You</span>
              </h2>
              <p className="mt-4 text-navy-600 text-lg leading-relaxed">
                When you choose Zenith Assure, you&apos;re choosing a partner who cares as deeply
                about your family as you do. Here&apos;s what you can always expect from us.
              </p>
              <Link
                href="/contact"
                className="mt-8 btn-shimmer inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-zenith-500 to-zenith-600 px-7 py-3.5 font-semibold text-white hover:from-zenith-600 hover:to-zenith-700 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
              >
                Get Started Today <ArrowRight className="h-5 w-5" />
              </Link>
            </ScrollReveal>
            <ScrollReveal direction="right">
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-zenith-200 glow-hover">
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
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
              Regulated <span className="bg-gradient-to-r from-zenith-600 to-care-500 bg-clip-text text-transparent">&amp; Accountable</span>
            </h2>
            <p className="mt-4 text-navy-600 text-lg max-w-2xl mx-auto">
              As a Scottish care provider, we are regulated by two key bodies that ensure the
              highest standards in social care across Scotland.
            </p>
          </ScrollReveal>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Care Inspectorate */}
            <ScrollReveal direction="left">
              <div className="relative rounded-2xl border border-zenith-200 bg-gradient-to-br from-white to-zenith-50/50 p-8 hover:shadow-lg hover:border-zenith-300 transition-all duration-300 overflow-hidden group">
                <div className="absolute top-0 right-0 w-40 h-40 bg-zenith-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-zenith-500/10 transition-colors" />
                <div className="relative">
                  <Image src="/images/logos/care-inspectorate.svg" alt="Care Inspectorate" width={200} height={67} className="mb-5 rounded-lg" />
                  <h3 className="font-display text-xl font-bold text-navy-900">Care Inspectorate</h3>
                  <p className="mt-1 text-sm font-semibold text-zenith-600">Scotland&apos;s Independent Care Regulator</p>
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
                      <div key={item.label} className="flex items-center gap-2 rounded-lg bg-zenith-100/60 p-2.5 hover:bg-zenith-100 transition-colors">
                        <item.icon className="h-4 w-4 text-zenith-600 shrink-0" />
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

      {/* Social proof */}
      <section className="relative bg-gradient-to-br from-navy-950 via-zenith-950 to-navy-950 text-white py-16 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        <ScrollReveal>
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
            <div className="flex justify-center gap-1 text-gold-400 mb-4">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Star className="h-6 w-6 fill-current" />
                </motion.div>
              ))}
            </div>
            <p className="font-display text-2xl sm:text-3xl font-bold max-w-2xl mx-auto">
              &ldquo;The care Mum receives is outstanding. We finally have peace of mind.&rdquo;
            </p>
            <p className="mt-4 text-navy-400">— A Zenith Assure Family</p>
          </div>
        </ScrollReveal>
      </section>
    </>
  );
}
