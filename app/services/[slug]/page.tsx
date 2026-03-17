"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Phone, CircleCheck, Shield } from "lucide-react";
import { SERVICES, SITE } from "@/lib/constants";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

interface Props {
  params: { slug: string };
}

export default function ServiceDetailPage({ params }: Props) {
  const service = SERVICES.find((s) => s.slug === params.slug);
  if (!service) {
    return (
      <div className="py-32 text-center">
        <h1 className="font-display text-4xl font-bold text-navy-900">Service Not Found</h1>
        <Link href="/services" className="mt-4 text-zenith-600 hover:underline">Back to Services</Link>
      </div>
    );
  }

  const idx = SERVICES.findIndex((s) => s.slug === params.slug);
  const prev = idx > 0 ? SERVICES[idx - 1] : null;
  const next = idx < SERVICES.length - 1 ? SERVICES[idx + 1] : null;

  return (
    <>
      {/* Header */}
      <section className="page-header">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm text-zenith-300 hover:text-white mb-6 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> All Services
            </Link>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-display text-4xl sm:text-5xl font-bold"
          >
            {service.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-4 text-lg text-navy-200 max-w-2xl"
          >
            {service.shortDesc}
          </motion.p>
        </div>
      </section>

      {/* Hero Image */}
      <section className="bg-white pt-10 sm:pt-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="relative w-full aspect-[21/9] rounded-2xl overflow-hidden shadow-lg group">
              <Image
                src={service.image}
                alt={service.title}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="100vw"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/20 to-transparent" />
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Content */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Main */}
            <ScrollReveal direction="left" className="lg:col-span-2">
              <h2 className="font-display text-2xl font-bold text-navy-900 mb-4">
                About This Service
              </h2>
              <p className="text-navy-600 leading-relaxed text-lg">{service.description}</p>

              <h3 className="font-display text-xl font-bold text-navy-900 mt-10 mb-5">
                What&apos;s Included
              </h3>
              <ul className="space-y-3">
                {service.features.map((f, i) => (
                  <motion.li
                    key={f}
                    initial={{ opacity: 0, x: -15 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-start gap-3"
                  >
                    <CircleCheck className="h-5 w-5 text-care-500 shrink-0 mt-0.5" />
                    <span className="text-navy-700">{f}</span>
                  </motion.li>
                ))}
              </ul>
            </ScrollReveal>

            {/* Sidebar */}
            <ScrollReveal direction="right" className="space-y-6">
              <div className="rounded-2xl bg-zenith-50 border border-zenith-200 p-7 glow-hover">
                <h3 className="font-display text-lg font-bold text-navy-900 mb-3">
                  Arrange This Service
                </h3>
                <p className="text-sm text-navy-600 mb-5">
                  Get in touch for a free, no-obligation assessment. We&apos;ll visit you at home
                  to discuss your needs and create a personalised plan.
                </p>
                <Link
                  href="/contact"
                  className="block text-center btn-shimmer rounded-xl bg-gradient-to-r from-zenith-500 to-zenith-600 px-5 py-3.5 font-semibold text-white hover:from-zenith-600 hover:to-zenith-700 transition-all shadow-md"
                >
                  Request a Free Assessment
                </Link>
                <a
                  href={`tel:${SITE.phone.replace(/\s/g, "")}`}
                  className="mt-3 flex items-center justify-center gap-2 rounded-xl border-2 border-zenith-300 px-5 py-3 font-semibold text-zenith-700 hover:bg-zenith-100 transition-colors"
                >
                  <Phone className="h-4 w-4" />
                  {SITE.phone}
                </a>
              </div>

              <div className="rounded-2xl bg-navy-950 text-white p-7 relative overflow-hidden group">
                <div className="absolute inset-0 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
                <div className="relative">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="h-5 w-5 text-zenith-400" />
                    <h3 className="font-display text-lg font-bold">Care Inspectorate Regulated</h3>
                  </div>
                  <p className="text-sm text-navy-300">
                    All our services are regulated by the Care Inspectorate and our staff
                    are registered with the SSSC, ensuring the highest standards of safety and quality.
                  </p>
                  <p className="mt-3 text-xs text-navy-500">
                    Registration: {SITE.careInspectorateNumber}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Prev/Next navigation */}
      <section className="bg-gradient-to-b from-zenith-50/50 to-white border-t border-zenith-100 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex justify-between">
          {prev ? (
            <Link
              href={`/services/${prev.slug}`}
              className="flex items-center gap-2 text-sm font-semibold text-zenith-700 hover:text-zenith-600 group transition-all"
            >
              <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" /> {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/services/${next.slug}`}
              className="flex items-center gap-2 text-sm font-semibold text-zenith-700 hover:text-zenith-600 group transition-all"
            >
              {next.title} <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          ) : (
            <span />
          )}
        </div>
      </section>
    </>
  );
}
