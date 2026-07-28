"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Shield, Heart, Award, Users, Target, Eye, Clock } from "lucide-react";
import { ScrollReveal, ScrollRevealGroup, ScrollRevealItem } from "@/components/ui/ScrollReveal";

const ICON_MAP: Record<string, React.ElementType> = { Shield, Heart, Award, Users, Target, Eye, Clock };

interface AboutPageClientProps {
  values: { icon: string; title: string; desc: string; gradient: string }[];
  timeline: { year: string; desc: string }[];
  teamStructure: { role: string; accent: string; width: string }[];
  siteName: string;
  tagline: string;
}

export function AboutPageClient({ values, timeline, teamStructure, siteName, tagline }: AboutPageClientProps) {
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
            About Us
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-4 text-lg text-navy-200 max-w-2xl mx-auto"
          >
            A care service built around dignity, compassion and dependable support.
          </motion.p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-24">
            <ScrollReveal direction="left">
              <div className="inline-flex items-center gap-2 rounded-full bg-CareBusiness-100 px-4 py-1.5 text-sm font-semibold text-CareBusiness-700 mb-4">
                <Target className="h-4 w-4" />
                Who We Are
              </div>
              <h2 className="font-display text-3xl font-bold text-navy-900 mb-4">
                A care provider committed to <span className="bg-gradient-to-r from-CareBusiness-600 to-care-500 bg-clip-text text-transparent">person-centred support</span>
              </h2>
              <p className="text-navy-600 leading-relaxed">
                We are a care provider committed to delivering person-centred support for individuals
                who need help to live safely and well at home. Our work is guided by the belief that
                good care is not only about meeting practical needs, but also about preserving dignity,
                encouraging independence and building trusting relationships with the people we support.
              </p>
            </ScrollReveal>
            <ScrollReveal direction="right">
              <div className="inline-flex items-center gap-2 rounded-full bg-care-500/10 px-4 py-1.5 text-sm font-semibold text-care-600 mb-4">
                <Eye className="h-4 w-4" />
                Our Approach
              </div>
              <h2 className="font-display text-3xl font-bold text-navy-900 mb-4">
                We start by <span className="bg-gradient-to-r from-care-500 to-gold-400 bg-clip-text text-transparent">listening</span>
              </h2>
              <p className="text-navy-600 leading-relaxed">
                Every person has different routines, preferences, priorities and support needs, so we
                take time to understand what matters most before care begins. From there, we shape
                support around the individual, aiming for care that is consistent, respectful and
                responsive to change.
              </p>
              <p className="mt-4 text-navy-600 leading-relaxed">
                Our approach is centred on communication, reliability and thoughtful care planning.
                We want individuals and families to feel informed, reassured and confident in
                the support being provided.
              </p>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Logo showcase */}
      <section className="bg-gradient-to-b from-CareBusiness-50/50 to-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="flex flex-col items-center text-center">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-CareBusiness-400/10 via-transparent to-gold-400/10 rounded-full blur-3xl scale-150" />
              <Image
                src="/care_logo.png"
                alt="Care Business Group"
                width={440}
                height={440}
                className="relative w-[28rem] h-auto drop-shadow-xl"
              />
            </div>

          </ScrollReveal>
        </div>
      </section>

      {/* Values */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
              Our Core <span className="bg-gradient-to-r from-CareBusiness-600 to-sunset-500 bg-clip-text text-transparent">Values</span>
            </h2>
            <p className="mt-4 text-navy-600 text-lg max-w-xl mx-auto">
              These values guide every decision we make and every interaction we have.
            </p>
          </ScrollReveal>
          <ScrollRevealGroup className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" staggerDelay={0.08}>
            {values.map((v) => {
              const Icon = ICON_MAP[v.icon] || Heart;
              return (
                <ScrollRevealItem key={v.title}>
                  <div className="gradient-border-card bg-white rounded-2xl p-7 shadow-sm border border-CareBusiness-100 hover:shadow-lg transition-all duration-300 group">
                    <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${v.gradient} text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 font-display text-lg font-bold text-navy-900">{v.title}</h3>
                    <p className="mt-2 text-sm text-navy-500 leading-relaxed">{v.desc}</p>
                  </div>
                </ScrollRevealItem>
              );
            })}
          </ScrollRevealGroup>
        </div>
      </section>

      {/* Organisational Structure */}
      <section className="bg-gradient-to-b from-CareBusiness-50/50 to-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
              Our Team <span className="bg-gradient-to-r from-CareBusiness-600 to-care-500 bg-clip-text text-transparent">Structure</span>
            </h2>
            <p className="mt-4 text-navy-600 text-lg max-w-xl mx-auto">
              A clear leadership hierarchy ensures accountability, quality, and seamless care delivery.
            </p>
          </ScrollReveal>
          <div className="mx-auto max-w-4xl flex flex-col items-center gap-0">
            {teamStructure.map((item, i) => (
              <ScrollReveal key={i} delay={i * 0.08} className={`w-full ${item.width}`}>
                <div className="flex flex-col items-center w-full">
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    className={`w-full bg-gradient-to-r ${item.accent} text-white text-center py-3.5 px-6 font-display font-semibold shadow-md ${i === 0 ? "rounded-t-xl" : ""} ${i === 5 ? "rounded-b-xl" : ""}`}
                  >
                    {item.role}
                  </motion.div>
                </div>
              </ScrollReveal>
            ))}
            <ScrollReveal delay={0.5} className="mt-4 grid grid-cols-2 gap-4 max-w-[720px] w-full">
              <motion.div
                whileHover={{ scale: 1.03 }}
                className="rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 text-white text-center py-3.5 px-4 font-display font-semibold text-sm shadow-md"
              >
                Admin &amp; Compliance Officer
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.03 }}
                className="rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 text-white text-center py-3.5 px-4 font-display font-semibold text-sm shadow-md"
              >
                Training &amp; Quality Lead
              </motion.div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
              Our <span className="bg-gradient-to-r from-gold-400 to-sunset-500 bg-clip-text text-transparent">Journey</span>
            </h2>
          </ScrollReveal>
          <div className="max-w-2xl mx-auto space-y-0">
            {timeline.map((item, i) => (
              <ScrollReveal key={i} delay={i * 0.1}>
                <div className="flex gap-6">
                  <div className="flex flex-col items-center">
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      className="h-12 w-12 rounded-xl bg-gradient-to-br from-CareBusiness-500 to-CareBusiness-600 text-white flex items-center justify-center font-display font-bold text-lg shrink-0 shadow-md"
                    >
                      {i + 1}
                    </motion.div>
                    {i < timeline.length - 1 && <div className="w-0.5 flex-1 bg-gradient-to-b from-CareBusiness-300 to-CareBusiness-100 mt-2" />}
                  </div>
                  <div className="pb-10">
                    <h3 className="font-display text-lg font-bold text-navy-900">{item.year}</h3>
                    <p className="mt-1 text-navy-600 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
