"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Shield, Heart, Clock, Users, Award, ArrowRight, CircleCheck, Sparkles } from "lucide-react";
import { SITE, SERVICES } from "@/lib/constants";
import { ScrollReveal, ScrollRevealGroup, ScrollRevealItem } from "@/components/ui/ScrollReveal";
import { TestimonialCarousel } from "@/components/ui/TestimonialCarousel";
import { TiltCard } from "@/components/ui/TiltCard";

const TRUST_BADGES = [
  { label: "Free Assessment", desc: "No-obligation care assessment" },
  { label: "Person-Centred", desc: "Care shaped around you" },
  { label: "Registered in Scotland", desc: "Company No. 12345678" },
  { label: "Responsive", desc: "Prompt communication" },
];

const WHY_POINTS = [
  {
    icon: Shield,
    title: "Person-Centred Approach",
    desc: "Every care package is shaped around the individual — their needs, routines, preferences and the level of support required.",
    gradient: "from-CareBusiness-500 to-CareBusiness-600",
  },
  {
    icon: Heart,
    title: "Respect and Dignity",
    desc: "We believe good care protects dignity, supports independence and values each person as an individual.",
    gradient: "from-peak-500 to-sunset-500",
  },
  {
    icon: Clock,
    title: "Flexible Support",
    desc: "Needs can change over time. Our service is designed to adapt so support remains suitable as circumstances evolve.",
    gradient: "from-gold-400 to-sunset-500",
  },
  {
    icon: Users,
    title: "Committed Staff",
    desc: "Our carers are selected and supported to deliver care that is professional, compassionate and responsive.",
    gradient: "from-care-500 to-care-600",
  },
];

const SERVICE_ICONS: Record<string, React.ElementType> = {
  Home: Heart,
  Clock: Clock,
  Brain: Shield,
  Stethoscope: Award,
  Heart: Heart,
  Users: Users,
};

const SERVICE_COLORS = [
  { bg: "bg-CareBusiness-100", text: "text-CareBusiness-600", hover: "group-hover:bg-CareBusiness-600", border: "hover:border-CareBusiness-300", shadow: "hover:shadow-CareBusiness-500/10" },
  { bg: "bg-sunset-500/10", text: "text-sunset-500", hover: "group-hover:bg-sunset-500", border: "hover:border-sunset-300", shadow: "hover:shadow-sunset-500/10" },
  { bg: "bg-care-500/10", text: "text-care-600", hover: "group-hover:bg-care-600", border: "hover:border-care-300", shadow: "hover:shadow-care-500/10" },
  { bg: "bg-peak-500/10", text: "text-peak-500", hover: "group-hover:bg-peak-500", border: "hover:border-peak-300", shadow: "hover:shadow-peak-500/10" },
  { bg: "bg-gold-400/10", text: "text-gold-500", hover: "group-hover:bg-gold-500", border: "hover:border-gold-300", shadow: "hover:shadow-gold-400/10" },
  { bg: "bg-CareBusiness-100", text: "text-CareBusiness-600", hover: "group-hover:bg-CareBusiness-600", border: "hover:border-CareBusiness-300", shadow: "hover:shadow-CareBusiness-500/10" },
];

interface Testimonial {
  quote: string;
  name: string;
  relation: string;
  rating: number;
}

export function HomePageClient({ testimonials }: { testimonials: Testimonial[] }) {
  const reduceMotion = useReducedMotion();
  const entrance = {
    duration: reduceMotion ? 0 : 0.45,
    ease: [0.16, 1, 0.3, 1],
  } as const;
  const entranceDelay = (delay: number) => (reduceMotion ? 0 : delay);

  return (
    <>
      {/* ══════════ HERO ══════════ */}
      <section className="relative bg-gradient-to-br from-navy-950 via-navy-900 to-CareBusiness-900 text-white overflow-hidden">
        {/* Animated gradient mesh */}
        <div className="absolute inset-0 gradient-mesh" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/10 to-transparent" aria-hidden="true" />
        <div className="absolute inset-0 opacity-[0.03] dot-grid dot-grid-lg" aria-hidden="true" />

        <div className="relative mx-auto max-w-site px-4 sm:px-6 lg:px-8 py-12 sm:py-20 lg:py-24">
          <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-14">
            <div className="flex-1 max-w-3xl">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-sm text-CareBusiness-300 mb-4 sm:mb-6 backdrop-blur-sm">
                <Heart className="h-4 w-4" />
                Compassionate Home Care
              </div>

              {/* Heading */}
              <h1 className="font-display text-[2.35rem] sm:text-5xl lg:text-[3.45rem] xl:text-6xl font-bold leading-[1.05] sm:leading-[1.08]">
                Quality care and support{" "}
                <span className="bg-gradient-to-r from-CareBusiness-300 via-care-400 to-gold-300 bg-clip-text text-transparent motion-safe:animate-gradient bg-[length:200%_auto]">
                  delivered with dignity
                </span>
              </h1>

              {/* Subtitle — Immediate LCP render */}
              <p className="mt-5 sm:mt-6 text-base sm:text-xl text-navy-200 leading-relaxed max-w-xl">
                At Care Business Group, we provide person-centred home care
                tailored to individual needs, routines and preferences. Whether support
                is needed for a few hours a week or as part of a wider care plan, we are
                here to help people remain safe, comfortable and independent at home.
              </p>

              {/* Buttons — stagger 4 */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...entrance, delay: entranceDelay(0.32) }}
                className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-3 sm:gap-4"
              >
                <Link
                  href="/free-assessment"
                  className="btn-shimmer pressable-lift inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-8 py-4 font-semibold text-white hover:from-CareBusiness-400 hover:to-CareBusiness-500 shadow-xl shadow-CareBusiness-500/25 hover:shadow-2xl hover:shadow-CareBusiness-500/30"
                >
                  Book a Free Assessment
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </motion.div>

              {/* Trust points — stagger 5 */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ ...entrance, delay: entranceDelay(0.4) }}
                className="mt-6 sm:mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-navy-300"
              >
                {["No-obligation assessment", "Flexible support", "Responsive communication"].map((label, i) => (
                  <motion.span
                    key={label}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ ...entrance, delay: entranceDelay(0.46 + i * 0.05) }}
                    className="flex items-center gap-2"
                  >
                    <CircleCheck className="h-4 w-4 text-care-400" /> {label}
                  </motion.span>
                ))}
              </motion.div>
            </div>

            {/* Hero Image */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ ...entrance, duration: reduceMotion ? 0 : 0.55, delay: entranceDelay(0.22) }}
              className="hidden lg:block relative w-full max-w-[500px] xl:max-w-[560px] 2xl:max-w-[620px]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-CareBusiness-400/20 to-gold-400/20 rounded-[3rem] blur-3xl scale-110" />
              <div className="relative h-[520px] xl:h-[580px] 2xl:h-[640px] w-full rounded-[2rem] xl:rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl">
                <Image
                  src="/images/services/live-in-care.jpg"
                  alt="Compassionate Home Care Professional"
                  fill
                  sizes="(max-width: 1024px) 100vw, (max-width: 1280px) 500px, 620px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent pointer-events-none" />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" className="w-full h-auto">
            <path d="M0 60L1440 60L1440 30C1440 30 1200 0 720 0C240 0 0 30 0 30L0 60Z" fill="white" />
          </svg>
        </div>
      </section>

      {/* ══════════ TRUST BADGES ══════════ */}
      <section className="bg-white relative">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8 py-14">
          <ScrollRevealGroup className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8" staggerDelay={0.12}>
            {TRUST_BADGES.map((badge) => (
              <ScrollRevealItem key={badge.label}>
                <div className="pressable-lift text-center p-6 rounded-xl bg-CareBusiness-50 hover:shadow-sm">
                  <p className="font-display text-lg font-bold text-CareBusiness-600">{badge.label}</p>
                  <p className="mt-2 text-sm font-medium text-navy-500">{badge.desc}</p>
                </div>
              </ScrollRevealItem>
            ))}
          </ScrollRevealGroup>
        </div>
        <div className="h-px bg-gradient-to-r from-transparent via-CareBusiness-200 to-transparent" />
      </section>

      {/* ══════════ SERVICES ══════════ */}
      <section className="bg-gradient-to-b from-white via-CareBusiness-50/30 to-white py-20 sm:py-24">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center max-w-2xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 rounded-full bg-CareBusiness-100 px-4 py-1.5 text-sm font-semibold text-CareBusiness-700 mb-4">
              <Sparkles className="h-4 w-4" />
              What We Offer
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
              Our <span className="bg-gradient-to-r from-CareBusiness-600 to-care-500 bg-clip-text text-transparent">Care Services</span>
            </h2>
            <p className="mt-4 text-navy-600 text-lg leading-relaxed">
              We offer a comprehensive range of home care services, each tailored
              to meet the unique needs of every individual.
            </p>
          </ScrollReveal>
          <ScrollRevealGroup className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" staggerDelay={0.08}>
            {SERVICES.map((service, i) => {
              const Icon = SERVICE_ICONS[service.icon] || Heart;
              const colors = SERVICE_COLORS[i % SERVICE_COLORS.length];
              return (
                <ScrollRevealItem key={service.slug}>
                  <Link
                    href={`/services/${service.slug}`}
                    className={`group pressable-lift gradient-border-card flex h-full flex-col bg-white rounded-2xl p-7 shadow-sm border border-CareBusiness-100/80 hover:shadow-xl ${colors.shadow} ${colors.border}`}
                  >
                    <div className={`h-12 w-12 rounded-xl ${colors.bg} ${colors.text} flex items-center justify-center ${colors.hover} group-hover:text-white transition-[transform,box-shadow,background-color,color] duration-200 ease-out group-hover:shadow-lg group-hover:scale-[1.06]`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold text-navy-900 group-hover:text-CareBusiness-600 transition-colors">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm text-navy-500 leading-relaxed">
                      {service.shortDesc}
                    </p>
                    <span className="mt-auto pt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-CareBusiness-600 transition-[gap] duration-200 ease-out group-hover:gap-3">
                      Learn more <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </Link>
                </ScrollRevealItem>
              );
            })}
          </ScrollRevealGroup>
          <ScrollReveal delay={0.3} className="text-center mt-12">
            <Link
              href="/services"
              className="pressable-lift inline-flex items-center gap-2 rounded-xl border-2 border-CareBusiness-600 px-7 py-3.5 font-semibold text-CareBusiness-700 hover:bg-CareBusiness-600 hover:text-white hover:shadow-lg hover:shadow-CareBusiness-500/20"
            >
              View All Services <ArrowRight className="h-5 w-5" />
            </Link>
          </ScrollReveal>
        </div>
      </section>

      {/* ══════════ WHY CHOOSE US ══════════ */}
      <section className="bg-gradient-to-b from-white to-gold-300/5 py-20 sm:py-24">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <ScrollReveal direction="left">
              <div className="inline-flex items-center gap-2 rounded-full bg-CareBusiness-100 px-4 py-1.5 text-sm font-semibold text-CareBusiness-700 mb-4">
                <Award className="h-4 w-4" />
                Why Choose Us
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
                Why Families Trust{" "}
                <span className="bg-gradient-to-r from-CareBusiness-600 to-care-500 bg-clip-text text-transparent">Care Business</span>
              </h2>
              <p className="mt-4 text-navy-600 text-lg leading-relaxed">
                We focus on the things that matter most to individuals and families: respectful care,
                dependable communication, consistency of support and attention to personal preferences.
              </p>
              <Link
                href="/why-us"
                className="mt-8 inline-flex items-center gap-2 text-CareBusiness-600 font-semibold hover:gap-3 transition-all group"
              >
                Learn more about us <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </ScrollReveal>
            <ScrollRevealGroup className="grid sm:grid-cols-2 gap-5" staggerDelay={0.1}>
              {WHY_POINTS.map((point) => (
                <ScrollRevealItem key={point.title}>
                  <TiltCard className="group">
                    <div className="rounded-2xl bg-white p-6 shadow-sm border border-navy-100 hover:shadow-lg hover:border-CareBusiness-200 transition-all duration-300 glow-hover">
                      <div className={`h-11 w-11 rounded-xl bg-gradient-to-br ${point.gradient} flex items-center justify-center text-white shadow-md group-hover:scale-[1.06] transition-transform duration-200 ease-out`}>
                        <point.icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 font-display text-base font-bold text-navy-900">
                        {point.title}
                      </h3>
                      <p className="mt-2 text-sm text-navy-500 leading-relaxed">{point.desc}</p>
                    </div>
                  </TiltCard>
                </ScrollRevealItem>
              ))}
            </ScrollRevealGroup>
          </div>
        </div>
      </section>

      {/* ══════════ TESTIMONIALS ══════════ */}
      <section className="relative bg-gradient-to-br from-navy-950 via-CareBusiness-950 to-navy-950 text-white py-20 sm:py-24 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-CareBusiness-500/50 to-transparent" />
        <div className="absolute inset-0 opacity-[0.03] dot-grid" aria-hidden="true" />
        {/* Floating accent blobs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-CareBusiness-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-care-500/5 rounded-full blur-3xl" />

        <div className="relative mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              What you can expect{" "}
              <span className="bg-gradient-to-r from-gold-300 to-gold-400 bg-clip-text text-transparent">from us</span>
            </h2>
            <p className="mt-4 text-navy-300 text-lg max-w-xl mx-auto">
              We know that inviting a care provider into your home requires trust. As client and family
              feedback is received and approved for publication, selected testimonials will appear here.
            </p>
          </ScrollReveal>

          {testimonials.length > 0 ? (
            <TestimonialCarousel testimonials={testimonials} />
          ) : (
            <ScrollReveal>
              <div className="relative rounded-3xl border border-CareBusiness-500/20 bg-navy-900/60 backdrop-blur-sm overflow-hidden py-16 px-8 text-center">
                {/* Animated gradient ring */}
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-CareBusiness-500/10 via-gold-400/5 to-care-500/10 motion-safe:animate-pulse-soft" />
                <div className="relative">
                  {/* Stars decoration */}
                  <div className="flex justify-center gap-2 mb-6">
                    {[...Array(5)].map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.92, rotate: reduceMotion ? 0 : -8 }}
                        animate={{ opacity: reduceMotion ? 1 : [0.55, 1, 0.55], scale: 1, rotate: 0 }}
                        transition={{
                          delay: entranceDelay(i * 0.08),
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
                    transition={entrance}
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
                      <a
                        href="/reviews"
                        className="btn-shimmer pressable-lift inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-400 to-sunset-500 px-7 py-3.5 font-semibold text-navy-950 hover:from-gold-300 hover:to-sunset-400 shadow-lg shadow-gold-400/20"
                      >
                        <Sparkles className="h-5 w-5" />
                        Leave a Review
                      </a>
                    </div>
                  </motion.div>
                </div>
              </div>
            </ScrollReveal>
          )}
        </div>
      </section>

      {/* ══════════ HOW IT WORKS ══════════ */}
      <section className="bg-gradient-to-b from-white via-care-50/10 to-CareBusiness-50/30 py-20 sm:py-24">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
              How to get <span className="bg-gradient-to-r from-care-500 to-CareBusiness-600 bg-clip-text text-transparent">started</span>
            </h2>
            <p className="mt-4 text-navy-600 text-lg">
              From your first contact to support beginning, we make the process clear and manageable.
            </p>
          </ScrollReveal>
          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Animated connecting line */}
            <ScrollReveal direction="none" className="hidden md:block absolute top-[60px] left-[16.6%] right-[16.6%]">
              <div className="h-0.5 bg-gradient-to-r from-CareBusiness-300 via-gold-300 to-care-300" />
            </ScrollReveal>
            {[
              { step: "1", title: "Get in Touch", desc: "Contact us by phone, email or through our website to tell us a little about the support you need.", gradient: "from-CareBusiness-500 to-CareBusiness-600", shadow: "shadow-CareBusiness-500/20" },
              { step: "2", title: "Free Assessment", desc: "We arrange a free, no-obligation care assessment to understand the individual's needs, routines and preferences.", gradient: "from-sunset-500 to-gold-500", shadow: "shadow-sunset-500/20" },
              { step: "3", title: "Care Begins", desc: "We prepare a care plan and, once everything is agreed, support begins with regular review to ensure it remains right for the individual.", gradient: "from-care-500 to-care-600", shadow: "shadow-care-500/20" },
            ].map((item, i) => (
              <ScrollReveal key={item.step} delay={i * 0.15}>
                <div className="relative text-center group">
                  <div className={`relative z-10 mx-auto h-[120px] w-[120px] rounded-2xl bg-gradient-to-br ${item.gradient} text-white flex flex-col items-center justify-center shadow-xl ${item.shadow} transition-transform duration-200 ease-out group-hover:scale-[1.03]`}>
                    <span className="text-white/50 text-sm font-semibold">Step</span>
                    <span className="font-display text-4xl font-bold -mt-1">{item.step}</span>
                  </div>
                  <h3 className="mt-6 font-display text-xl font-bold text-navy-900">{item.title}</h3>
                  <p className="mt-2 text-navy-600 leading-relaxed max-w-xs mx-auto">{item.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
          <ScrollReveal delay={0.4} className="text-center mt-14">
            <Link
              href="/free-assessment"
              className="btn-shimmer pressable-lift inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-8 py-4 font-semibold text-white hover:from-CareBusiness-600 hover:to-CareBusiness-700 shadow-lg shadow-CareBusiness-500/20 hover:shadow-xl"
            >
              Arrange a Free Assessment <ArrowRight className="h-5 w-5" />
            </Link>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}

