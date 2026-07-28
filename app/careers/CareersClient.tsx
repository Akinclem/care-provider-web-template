"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Award, Clock, TrendingUp, Users, CircleCheck, ArrowRight, Sparkles } from "lucide-react";
import { ScrollReveal, ScrollRevealGroup, ScrollRevealItem } from "@/components/ui/ScrollReveal";

const BENEFITS = [
  { icon: TrendingUp, title: "Competitive Pay", desc: "Above industry-average rates with regular pay reviews.", gradient: "from-care-500 to-care-600" },
  { icon: Award, title: "Paid Training", desc: "Full induction, ongoing CPD, and specialist certifications — all paid.", gradient: "from-CareBusiness-500 to-CareBusiness-600" },
  { icon: Clock, title: "Flexible Hours", desc: "Full-time, part-time, and bank shifts available to suit your lifestyle.", gradient: "from-sunset-500 to-gold-500" },
  { icon: Heart, title: "Supportive Team", desc: "Dedicated care coordinators and 24/7 on-call support.", gradient: "from-peak-500 to-sunset-500" },
  { icon: Users, title: "Career Progression", desc: "Clear pathways from carer to senior carer, team leader, and beyond.", gradient: "from-gold-400 to-sunset-500" },
  { icon: CircleCheck, title: "Pension & Benefits", desc: "Workplace pension, mileage allowance, and referral bonuses.", gradient: "from-CareBusiness-600 to-care-500" },
];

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

export default function CareersClient({ initialJobs }: { initialJobs: JobListing[] }) {
  return (
    <>
      {/* Header */}
      <section className="page-header">
        <div className="relative mx-auto max-w-site px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-sm text-CareBusiness-300 mb-6 backdrop-blur-sm"
          >
            <Sparkles className="h-4 w-4" />
            We&apos;re Hiring
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-display text-4xl sm:text-5xl font-bold"
          >
            Join Our Team
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-4 text-lg text-navy-200 max-w-2xl mx-auto"
          >
            Make a real difference in people&apos;s lives. We&apos;re looking for compassionate,
            dedicated individuals who share our passion for outstanding care.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Link
              href="#openings"
              className="mt-8 btn-shimmer inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-7 py-3.5 font-semibold text-white hover:from-CareBusiness-400 hover:to-CareBusiness-500 transition-all shadow-lg"
            >
              View Open Roles <ArrowRight className="h-5 w-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Why work with us */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
              Why Work <span className="bg-gradient-to-r from-CareBusiness-600 to-care-500 bg-clip-text text-transparent">With Us</span>
            </h2>
            <p className="mt-4 text-navy-600 text-lg max-w-xl mx-auto">
              We invest in our people because great care starts with a great team.
            </p>
          </ScrollReveal>
          <ScrollRevealGroup className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" staggerDelay={0.08}>
            {BENEFITS.map((b) => (
              <ScrollRevealItem key={b.title}>
                <div className="flex gap-4 p-5 rounded-2xl border border-CareBusiness-100 hover:shadow-lg hover:border-CareBusiness-300 transition-all duration-300 hover:-translate-y-1 group">
                  <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${b.gradient} text-white flex items-center justify-center shrink-0 shadow-md group-hover:scale-110 transition-transform duration-300`}>
                    <b.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-navy-900">{b.title}</h3>
                    <p className="mt-1 text-sm text-navy-500">{b.desc}</p>
                  </div>
                </div>
              </ScrollRevealItem>
            ))}
          </ScrollRevealGroup>
        </div>
      </section>

      {/* Open roles */}
      <section id="openings" className="bg-gradient-to-b from-CareBusiness-50/50 to-white py-20 sm:py-24 scroll-mt-20">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
              Current <span className="bg-gradient-to-r from-gold-400 to-sunset-500 bg-clip-text text-transparent">Openings</span>
            </h2>
            <p className="mt-4 text-navy-600 text-lg">
              Don&apos;t see the right role? Send us your CV — we&apos;re always happy to hear
              from talented care professionals.
            </p>
          </ScrollReveal>
          <ScrollRevealGroup className="space-y-4 max-w-3xl mx-auto" staggerDelay={0.1}>
            {initialJobs.map((role) => (
              <ScrollRevealItem key={role.title}>
                <div className="gradient-border-card bg-white rounded-2xl p-7 border border-CareBusiness-100 hover:shadow-lg hover:shadow-CareBusiness-500/5 hover:border-CareBusiness-300 transition-all duration-300 group">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h3 className="font-display text-lg font-bold text-navy-900">{role.title}</h3>
                      <p className="text-sm text-navy-400 mt-1 font-medium">
                        {role.type} &middot; {role.location}
                      </p>
                      <p className="mt-2 text-sm text-navy-600 line-clamp-3">{role.description}</p>
                    </div>
                    <Link
                      href={`/careers/apply?role=${encodeURIComponent(role.title)}`}
                      className="shrink-0 btn-shimmer inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-6 py-2.5 text-sm font-semibold text-white hover:from-CareBusiness-600 hover:to-CareBusiness-700 transition-all shadow-md hover:-translate-y-0.5"
                    >
                      Apply <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </ScrollRevealItem>
            ))}
            {initialJobs.length === 0 && (
              <div className="text-center py-10">
                <p className="text-navy-500 italic">No current openings. Check back soon!</p>
              </div>
            )}
          </ScrollRevealGroup>
        </div>
      </section>

      {/* CTA */}
      <section className="relative bg-gradient-to-br from-navy-950 via-CareBusiness-950 to-navy-950 text-white py-16 overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] dot-grid" aria-hidden="true" />
        <ScrollReveal>
          <div className="relative mx-auto max-w-site px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              Ready to Make a <span className="bg-gradient-to-r from-gold-300 to-care-400 bg-clip-text text-transparent">Difference</span>?
            </h2>
            <p className="mt-4 text-navy-300 max-w-xl mx-auto">
              Whether you&apos;re an experienced care professional or looking to start a career
              in care, we&apos;d love to hear from you.
            </p>
            <Link
              href="/careers/apply"
              className="mt-6 btn-shimmer inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-7 py-3.5 font-semibold text-white hover:from-CareBusiness-400 hover:to-CareBusiness-500 transition-all shadow-lg hover:-translate-y-0.5"
            >
              Apply Now <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </ScrollReveal>
      </section>
    </>
  );
}
