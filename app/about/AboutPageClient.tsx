"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Shield, Heart, Award, Users, Target, Eye } from "lucide-react";
import { ScrollReveal, ScrollRevealGroup, ScrollRevealItem } from "@/components/ui/ScrollReveal";

const ICON_MAP: Record<string, React.ElementType> = { Shield, Heart, Award, Users, Target, Eye };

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
            We believe everyone deserves to live with dignity, comfort, and the right support —
            in the place they call home.
          </motion.p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-14">
            <ScrollReveal direction="left">
              <div className="inline-flex items-center gap-2 rounded-full bg-zenith-100 px-4 py-1.5 text-sm font-semibold text-zenith-700 mb-4">
                <Target className="h-4 w-4" />
                Our Mission
              </div>
              <h2 className="font-display text-3xl font-bold text-navy-900 mb-4">
                Empowering People to <span className="bg-gradient-to-r from-zenith-600 to-care-500 bg-clip-text text-transparent">Live Well</span> at Home
              </h2>
              <p className="text-navy-600 leading-relaxed">
                {siteName} was founded on a simple belief: that high-quality, compassionate care
                should be accessible to everyone. We partner with individuals and families to
                deliver personalised support that preserves independence, dignity, and quality of life.
              </p>
              <p className="mt-4 text-navy-600 leading-relaxed">
                Our team of dedicated professionals brings expertise, warmth, and genuine care
                to every visit. We don&apos;t just provide a service — we build lasting relationships
                built on trust.
              </p>
            </ScrollReveal>
            <ScrollReveal direction="right">
              <div className="inline-flex items-center gap-2 rounded-full bg-care-500/10 px-4 py-1.5 text-sm font-semibold text-care-600 mb-4">
                <Eye className="h-4 w-4" />
                Our Vision
              </div>
              <h2 className="font-display text-3xl font-bold text-navy-900 mb-4">
                Setting the Standard for <span className="bg-gradient-to-r from-care-500 to-gold-400 bg-clip-text text-transparent">Home Care</span>
              </h2>
              <p className="text-navy-600 leading-relaxed">
                We envision a future where no one has to leave their home to receive outstanding
                care. Through continuous investment in our people, training, and technology,
                we aim to be the most trusted home care provider in the communities we serve.
              </p>
              <p className="mt-4 text-navy-600 leading-relaxed">
                Every member of our team is committed to going above and beyond — because
                the people we care for are someone&apos;s parent, partner, or friend.
              </p>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Logo showcase */}
      <section className="bg-gradient-to-b from-zenith-50/50 to-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="flex flex-col items-center text-center">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-zenith-400/10 via-transparent to-gold-400/10 rounded-full blur-3xl scale-150" />
              <Image
                src="/zenith_logo.png"
                alt="Zenith Assure Care Group"
                width={440}
                height={440}
                className="relative w-[28rem] h-auto drop-shadow-xl"
              />
            </div>
            <h3 className="mt-6 font-display text-2xl font-bold text-navy-900">Zenith Assure Care Group</h3>
            <p className="text-zenith-600 font-semibold">{tagline}</p>
          </ScrollReveal>
        </div>
      </section>

      {/* Values */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
              Our Core <span className="bg-gradient-to-r from-zenith-600 to-sunset-500 bg-clip-text text-transparent">Values</span>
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
                  <div className="gradient-border-card bg-white rounded-2xl p-7 shadow-sm border border-zenith-100 hover:shadow-lg transition-all duration-300 group">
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
      <section className="bg-gradient-to-b from-zenith-50/50 to-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
              Our Team <span className="bg-gradient-to-r from-zenith-600 to-care-500 bg-clip-text text-transparent">Structure</span>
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
                      className="h-12 w-12 rounded-xl bg-gradient-to-br from-zenith-500 to-zenith-600 text-white flex items-center justify-center font-display font-bold text-lg shrink-0 shadow-md"
                    >
                      {i + 1}
                    </motion.div>
                    {i < timeline.length - 1 && <div className="w-0.5 flex-1 bg-gradient-to-b from-zenith-300 to-zenith-100 mt-2" />}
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
