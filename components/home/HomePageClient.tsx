"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Shield, Heart, Clock, Users, Award, Phone, ArrowRight, CircleCheck, Sparkles } from "lucide-react";
import { SITE, SERVICES } from "@/lib/constants";
import { ScrollReveal, ScrollRevealGroup, ScrollRevealItem } from "@/components/ui/ScrollReveal";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { TestimonialCarousel } from "@/components/ui/TestimonialCarousel";
import { TiltCard } from "@/components/ui/TiltCard";

const TRUST_STATS = [
  { value: "500+", label: "Families Supported", color: "text-zenith-600", bg: "bg-zenith-50" },
  { value: "98%", label: "Client Satisfaction", color: "text-care-600", bg: "bg-care-50" },
  { value: "CI", label: "Care Inspectorate Registered", color: "text-sunset-500", bg: "bg-orange-50" },
  { value: "24/7", label: "Care Available", color: "text-gold-500", bg: "bg-amber-50" },
];

const WHY_POINTS = [
  {
    icon: Shield,
    title: "Care Inspectorate Registered",
    desc: "Fully regulated by the Care Inspectorate with transparent inspection grades.",
    gradient: "from-zenith-500 to-zenith-600",
  },
  {
    icon: Heart,
    title: "Person-Centred Care",
    desc: "Every care plan is tailored around the individual — their needs, preferences, and routines.",
    gradient: "from-peak-500 to-sunset-500",
  },
  {
    icon: Clock,
    title: "Flexible & Responsive",
    desc: "From a few hours a week to 24/7 live-in care, we adapt to your changing needs.",
    gradient: "from-gold-400 to-sunset-500",
  },
  {
    icon: Users,
    title: "Trained & Vetted Staff",
    desc: "All carers are PVG-checked, professionally trained, and matched to your requirements.",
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
  { bg: "bg-zenith-100", text: "text-zenith-600", hover: "group-hover:bg-zenith-600", border: "hover:border-zenith-300", shadow: "hover:shadow-zenith-500/10" },
  { bg: "bg-sunset-500/10", text: "text-sunset-500", hover: "group-hover:bg-sunset-500", border: "hover:border-sunset-300", shadow: "hover:shadow-sunset-500/10" },
  { bg: "bg-care-500/10", text: "text-care-600", hover: "group-hover:bg-care-600", border: "hover:border-care-300", shadow: "hover:shadow-care-500/10" },
  { bg: "bg-peak-500/10", text: "text-peak-500", hover: "group-hover:bg-peak-500", border: "hover:border-peak-300", shadow: "hover:shadow-peak-500/10" },
  { bg: "bg-gold-400/10", text: "text-gold-500", hover: "group-hover:bg-gold-500", border: "hover:border-gold-300", shadow: "hover:shadow-gold-400/10" },
  { bg: "bg-zenith-100", text: "text-zenith-600", hover: "group-hover:bg-zenith-600", border: "hover:border-zenith-300", shadow: "hover:shadow-zenith-500/10" },
];

interface Testimonial {
  quote: string;
  name: string;
  relation: string;
  rating: number;
}

export function HomePageClient({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <>
      {/* ══════════ HERO ══════════ */}
      <section className="relative bg-gradient-to-br from-navy-950 via-navy-900 to-zenith-900 text-white overflow-hidden">
        {/* Animated gradient mesh */}
        <div className="absolute inset-0 gradient-mesh" />
        <div className="absolute top-0 right-0 w-[700px] h-[700px] bg-zenith-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 animate-pulse-soft" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-sunset-500/8 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />
        <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-care-500/5 rounded-full blur-3xl" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "48px 48px" }} />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
            <div className="flex-1 max-w-2xl">
              {/* Badge — stagger 1 */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-1.5 text-sm text-zenith-300 mb-6 backdrop-blur-sm"
              >
                <Shield className="h-4 w-4" />
                Care Inspectorate Registered
              </motion.div>

              {/* Heading — stagger 2 */}
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1]"
              >
                Quality Home Care{" "}
                <span className="bg-gradient-to-r from-zenith-300 via-care-400 to-gold-300 bg-clip-text text-transparent animate-gradient bg-[length:200%_auto]">
                  You Can Trust
                </span>
              </motion.h1>

              {/* Subtitle — stagger 3 */}
              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.35 }}
                className="mt-6 text-lg sm:text-xl text-navy-200 leading-relaxed max-w-xl"
              >
                Compassionate, professional care delivered in the comfort of your own home.
                From daily visits to 24/7 live-in support — we&apos;re here for you and your family.
              </motion.p>

              {/* Buttons — stagger 4 */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="mt-8 flex flex-col sm:flex-row gap-4"
              >
                <Link
                  href="/contact"
                  className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-zenith-500 to-zenith-600 px-8 py-4 font-semibold text-white hover:from-zenith-400 hover:to-zenith-500 transition-all shadow-xl shadow-zenith-500/25 hover:shadow-2xl hover:shadow-zenith-500/30 hover:-translate-y-0.5"
                >
                  Get a Free Assessment
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <a
                  href={`tel:${SITE.phone.replace(/\s/g, "")}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white/20 px-8 py-4 font-semibold text-white hover:bg-white/10 hover:border-white/30 transition-all backdrop-blur-sm"
                >
                  <Phone className="h-5 w-5" />
                  Call {SITE.phone}
                </a>
              </motion.div>

              {/* Trust points — stagger 5 */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.65 }}
                className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-navy-300"
              >
                {["Free Assessment", "No Obligations", "Same-Day Response"].map((label, i) => (
                  <motion.span
                    key={label}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + i * 0.1 }}
                    className="flex items-center gap-2"
                  >
                    <CircleCheck className="h-4 w-4 text-care-400" /> {label}
                  </motion.span>
                ))}
              </motion.div>
            </div>

            {/* Hero logo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="hidden lg:flex items-center justify-center"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-zenith-400/20 via-transparent to-gold-400/20 rounded-full blur-3xl scale-150 animate-pulse-soft" />
                <div className="relative bg-transparent backdrop-blur-sm rounded-3xl p-8 border border-white/10">
                  <Image
                    src="/zenith_logo.png"
                    alt="Zenith Assure Care Group"
                    width={600}
                    height={600}
                    className="relative w-[36rem] h-auto drop-shadow-2xl animate-float"
                    priority
                  />
                </div>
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

      {/* ══════════ TRUST STATS ══════════ */}
      <section className="bg-white relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
          <ScrollRevealGroup className="grid grid-cols-2 lg:grid-cols-4 gap-8" staggerDelay={0.12}>
            {TRUST_STATS.map((stat) => (
              <ScrollRevealItem key={stat.label}>
                <div className={`text-center p-6 rounded-2xl ${stat.bg} transition-transform duration-300 hover:scale-105`}>
                  <AnimatedCounter
                    value={stat.value}
                    className={`font-display text-4xl font-bold ${stat.color}`}
                  />
                  <p className="mt-2 text-sm font-medium text-navy-500">{stat.label}</p>
                </div>
              </ScrollRevealItem>
            ))}
          </ScrollRevealGroup>
        </div>
        <div className="h-px bg-gradient-to-r from-transparent via-zenith-200 to-transparent" />
      </section>

      {/* ══════════ SERVICES ══════════ */}
      <section className="bg-gradient-to-b from-white via-zenith-50/30 to-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center max-w-2xl mx-auto mb-14">
            <div className="inline-flex items-center gap-2 rounded-full bg-zenith-100 px-4 py-1.5 text-sm font-semibold text-zenith-700 mb-4">
              <Sparkles className="h-4 w-4" />
              What We Offer
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
              Our <span className="bg-gradient-to-r from-zenith-600 to-care-500 bg-clip-text text-transparent">Care Services</span>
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
                    className={`group gradient-border-card bg-white rounded-2xl p-7 shadow-sm border border-zenith-100/80 hover:shadow-xl ${colors.shadow} ${colors.border} transition-all duration-300 hover:-translate-y-1.5 block`}
                  >
                    <div className={`h-12 w-12 rounded-xl ${colors.bg} ${colors.text} flex items-center justify-center ${colors.hover} group-hover:text-white transition-all duration-300 group-hover:shadow-lg group-hover:scale-110`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold text-navy-900 group-hover:text-zenith-600 transition-colors">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm text-navy-500 leading-relaxed">
                      {service.shortDesc}
                    </p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-zenith-600 group-hover:gap-3 transition-all duration-300">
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
              className="btn-shimmer inline-flex items-center gap-2 rounded-xl border-2 border-zenith-600 px-7 py-3.5 font-semibold text-zenith-700 hover:bg-zenith-600 hover:text-white transition-all duration-300 hover:shadow-lg hover:shadow-zenith-500/20"
            >
              View All Services <ArrowRight className="h-5 w-5" />
            </Link>
          </ScrollReveal>
        </div>
      </section>

      {/* ══════════ WHY CHOOSE US ══════════ */}
      <section className="bg-gradient-to-b from-white to-gold-300/5 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <ScrollReveal direction="left">
              <div className="inline-flex items-center gap-2 rounded-full bg-zenith-100 px-4 py-1.5 text-sm font-semibold text-zenith-700 mb-4">
                <Award className="h-4 w-4" />
                Why Choose Us
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
                Why Families Trust{" "}
                <span className="bg-gradient-to-r from-zenith-600 to-care-500 bg-clip-text text-transparent">Zenith Assure</span>
              </h2>
              <p className="mt-4 text-navy-600 text-lg leading-relaxed">
                We go above and beyond to deliver care that truly makes a difference.
                Our commitment to excellence is reflected in everything we do.
              </p>
              <Link
                href="/why-us"
                className="mt-8 inline-flex items-center gap-2 text-zenith-600 font-semibold hover:gap-3 transition-all group"
              >
                Learn more about us <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </ScrollReveal>
            <ScrollRevealGroup className="grid sm:grid-cols-2 gap-5" staggerDelay={0.1}>
              {WHY_POINTS.map((point) => (
                <ScrollRevealItem key={point.title}>
                  <TiltCard className="group">
                    <div className="rounded-2xl bg-white p-6 shadow-sm border border-navy-100 hover:shadow-lg hover:border-zenith-200 transition-all duration-300 glow-hover">
                      <div className={`h-11 w-11 rounded-xl bg-gradient-to-br ${point.gradient} flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform duration-300`}>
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
      <section className="relative bg-gradient-to-br from-navy-950 via-zenith-950 to-navy-950 text-white py-20 sm:py-24 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-zenith-500/50 to-transparent" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "32px 32px" }} />
        {/* Floating accent blobs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-zenith-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-care-500/5 rounded-full blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold">
              What Families <span className="bg-gradient-to-r from-gold-300 to-gold-400 bg-clip-text text-transparent">Say</span>
            </h2>
            <p className="mt-4 text-navy-300 text-lg">
              Trusted by hundreds of families across Scotland.
            </p>
          </ScrollReveal>
          <TestimonialCarousel testimonials={testimonials} />
        </div>
      </section>

      {/* ══════════ HOW IT WORKS ══════════ */}
      <section className="bg-gradient-to-b from-white via-care-50/10 to-zenith-50/30 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-navy-900">
              Getting Started Is <span className="bg-gradient-to-r from-care-500 to-zenith-600 bg-clip-text text-transparent">Simple</span>
            </h2>
            <p className="mt-4 text-navy-600 text-lg">
              From your first call to your first visit, we make the process smooth and stress-free.
            </p>
          </ScrollReveal>
          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Animated connecting line */}
            <ScrollReveal direction="none" className="hidden md:block absolute top-[60px] left-[16.6%] right-[16.6%]">
              <div className="h-0.5 bg-gradient-to-r from-zenith-300 via-gold-300 to-care-300" />
            </ScrollReveal>
            {[
              { step: "1", title: "Free Assessment", desc: "Call us or fill in our contact form. We'll arrange a free home visit to understand your needs.", gradient: "from-zenith-500 to-zenith-600", shadow: "shadow-zenith-500/20" },
              { step: "2", title: "Personalised Care Plan", desc: "We create a detailed care plan tailored to you, matching you with the right carer.", gradient: "from-sunset-500 to-gold-500", shadow: "shadow-sunset-500/20" },
              { step: "3", title: "Care Begins", desc: "Your care starts on a date that suits you. We check in regularly to ensure everything is perfect.", gradient: "from-care-500 to-care-600", shadow: "shadow-care-500/20" },
            ].map((item, i) => (
              <ScrollReveal key={item.step} delay={i * 0.15}>
                <div className="relative text-center group">
                  <div className={`relative z-10 mx-auto h-[120px] w-[120px] rounded-2xl bg-gradient-to-br ${item.gradient} text-white flex flex-col items-center justify-center shadow-xl ${item.shadow} transition-transform duration-300 group-hover:scale-105 group-hover:-translate-y-1`}>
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
              href="/contact"
              className="btn-shimmer inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-zenith-500 to-zenith-600 px-8 py-4 font-semibold text-white hover:from-zenith-600 hover:to-zenith-700 transition-all shadow-lg shadow-zenith-500/20 hover:shadow-xl hover:-translate-y-0.5"
            >
              Start Your Free Assessment <ArrowRight className="h-5 w-5" />
            </Link>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}
