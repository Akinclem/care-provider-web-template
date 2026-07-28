"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { SERVICES } from "@/lib/constants";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export default function ServicesPageClient() {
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
            Comprehensive Care Solutions
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="font-display text-4xl sm:text-5xl font-bold"
          >
            Our Care Services
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-4 text-lg text-navy-200 max-w-2xl mx-auto"
          >
            Every person&apos;s care needs are unique. We offer a comprehensive range of services
            designed to support you or your loved one at every stage.
          </motion.p>
        </div>
      </section>

      {/* Services grid */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8 space-y-20">
          {SERVICES.map((service, i) => {
            const isEven = i % 2 === 0;
            return (
              <ScrollReveal key={service.slug} direction={isEven ? "left" : "right"}>
                <div
                  className={`flex flex-col lg:flex-row gap-10 lg:gap-14 items-center ${!isEven ? "lg:flex-row-reverse" : ""}`}
                >
                  {/* Image */}
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                    className="w-full lg:w-5/12 aspect-[4/3] rounded-2xl overflow-hidden shadow-lg relative group"
                  >
                    <Image
                      src={service.image}
                      alt={service.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                      sizes="(max-width: 1024px) 100vw, 42vw"
                    />
                    <div className={`absolute inset-0 bg-gradient-to-t from-navy-950/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                  </motion.div>
                  {/* Content */}
                  <div className="w-full lg:w-7/12">
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">
                      {service.title}
                    </h2>
                    <p className="mt-4 text-navy-600 leading-relaxed text-lg">{service.description}</p>
                    <ul className="mt-6 grid sm:grid-cols-2 gap-3">
                      {service.features.map((f, j) => (
                        <motion.li
                          key={f}
                          initial={{ opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: j * 0.05 }}
                          className="flex items-start gap-2.5 text-sm text-navy-700"
                        >
                          <span className="mt-1 h-5 w-5 rounded-full bg-CareBusiness-100 text-CareBusiness-600 flex items-center justify-center shrink-0">
                            <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 12 12">
                              <path d="M10.28 2.28a.75.75 0 00-1.06-1.06L4.5 5.94 2.78 4.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.06 0l5.25-5.25z" />
                            </svg>
                          </span>
                          {f}
                        </motion.li>
                      ))}
                    </ul>
                    <Link
                      href={`/services/${service.slug}`}
                      className="mt-8 btn-shimmer inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-7 py-3.5 font-semibold text-white hover:from-CareBusiness-600 hover:to-CareBusiness-700 transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 text-sm"
                    >
                      Learn More <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </section>
    </>
  );
}
