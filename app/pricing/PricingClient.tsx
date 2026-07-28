"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Info, Phone, ArrowRight } from "lucide-react";
import Link from "next/link";
import { SITE } from "@/lib/constants";

export default function PricingClient() {
  return (
    <div className="min-h-screen bg-navy-50 pt-24 pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <h1 className="text-4xl font-bold tracking-tight text-navy-900 sm:text-5xl mb-4">
            Transparent & Competitive Pricing
          </h1>
          <p className="text-lg text-navy-600">
            We believe in honest, straightforward pricing for high-quality care. Based on UK averages, our rates are highly competitive without compromising on the standard of compassion and expertise.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Companionship & Domestic Care */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl shadow-sm border border-navy-100 p-8 flex flex-col"
          >
            <h3 className="text-2xl font-bold text-navy-900 mb-2">Companionship & Domestic</h3>
            <p className="text-navy-500 mb-6">Ideal for regular visits, social interaction, and household support.</p>
            <div className="mb-6">
              <span className="text-4xl font-bold text-CareBusiness-600">£25.00</span>
              <span className="text-navy-500">/hour</span>
            </div>
            <ul className="space-y-4 mb-8 flex-1">
              {["Friendly conversations & social visits", "Light household tasks & cleaning", "Meal preparation", "Accompanying to appointments"].map((item, i) => (
                <li key={i} className="flex gap-3 text-navy-700">
                  <Check className="h-5 w-5 text-CareBusiness-500 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/contact"
              className="block w-full text-center bg-navy-50 text-navy-900 font-semibold py-3 rounded-xl hover:bg-navy-100 transition-colors"
            >
              Enquire Now
            </Link>
          </motion.div>

          {/* Personal Care */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="bg-CareBusiness-600 rounded-2xl shadow-lg border-2 border-CareBusiness-500 p-8 flex flex-col relative transform md:-translate-y-4"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-CareBusiness-900 text-white px-4 py-1 rounded-full text-sm font-semibold tracking-wide">
              MOST REQUESTED
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Personal Care</h3>
            <p className="text-CareBusiness-100 mb-6">Comprehensive daily living support tailored to individual needs.</p>
            <div className="mb-6">
              <span className="text-4xl font-bold text-white">£25.41</span>
              <span className="text-CareBusiness-100">/hour</span>
            </div>
            <ul className="space-y-4 mb-8 flex-1">
              {["Help with washing, dressing & hygiene", "Medication prompting & support", "Morning/bedtime routines", "Mobility assistance"].map((item, i) => (
                <li key={i} className="flex gap-3 text-white">
                  <Check className="h-5 w-5 text-CareBusiness-200 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/contact"
              className="block w-full text-center bg-white text-CareBusiness-700 font-semibold py-3 rounded-xl hover:bg-CareBusiness-50 transition-colors"
            >
              Enquire Now
            </Link>
          </motion.div>

          {/* Complex & Live-in Care */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl shadow-sm border border-navy-100 p-8 flex flex-col"
          >
            <h3 className="text-2xl font-bold text-navy-900 mb-2">Complex & Live-in</h3>
            <p className="text-navy-500 mb-6">Specialist nursing support or round-the-clock 24/7 designated carers.</p>
            <div className="mb-6">
              <span className="text-xl font-bold text-navy-900">Custom Assessment</span>
            </div>
            <ul className="space-y-4 mb-8 flex-1">
              {["Dementia & Alzheimer's Care", "Post-hospital discharge support", "PEG feeding & stoma care", "24/7 round-the-clock reassurance"].map((item, i) => (
                <li key={i} className="flex gap-3 text-navy-700">
                  <Check className="h-5 w-5 text-CareBusiness-500 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <Link
              href="/contact"
              className="block w-full text-center bg-navy-50 text-navy-900 font-semibold py-3 rounded-xl hover:bg-navy-100 transition-colors"
            >
              Request Quote
            </Link>
          </motion.div>
        </div>

        {/* Interactive Care Cost & Hours Estimator */}
        <CareCostCalculator />

        {/* Additional Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-navy-100 p-8"
        >
          <div className="flex gap-4 items-start">
            <Info className="h-6 w-6 text-CareBusiness-600 shrink-0 mt-1" />
            <div>
              <h3 className="text-xl font-semibold text-navy-900 mb-2">Important Information</h3>
              <p className="text-navy-600 mb-4">
                Our rates are carefully structured to provide fair wages for our dedicated professional carers while maintaining competitive pricing for our clients based on standard UK market rates.
              </p>
              <ul className="list-disc list-inside space-y-2 text-navy-600">
                <li>Rates may vary slightly for weekends, evenings, and bank holidays.</li>
                <li>Travel time and mileage may apply depending on your location.</li>
                <li>We conduct a free, no-obligation initial assessment to provide a tailored quote.</li>
              </ul>
            </div>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <h2 className="text-3xl font-bold text-navy-900 mb-6">Ready to discuss your care needs?</h2>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 bg-CareBusiness-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-CareBusiness-700 transition-colors"
            >
              Contact Us Online
              <ArrowRight className="h-5 w-5" />
            </Link>
            <a
              href={`tel:${SITE.phone.replace(/\s/g, "")}`}
              className="inline-flex items-center justify-center gap-2 bg-white text-navy-900 border-2 border-navy-200 px-8 py-4 rounded-xl font-semibold hover:border-navy-300 hover:bg-navy-50 transition-colors"
            >
              <Phone className="h-5 w-5" />
              Call {SITE.phoneDisplay}
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function CareCostCalculator() {
  const [careType, setCareType] = useState<"personal" | "companionship" | "complex">("personal");
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(14);

  const hourlyRate = careType === "personal" ? 25.41 : careType === "companionship" ? 25.00 : 32.00;
  const weeklyCost = Math.round(hoursPerWeek * hourlyRate);
  const monthlyCost = Math.round(weeklyCost * 4.33);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="mt-16 max-w-4xl mx-auto bg-gradient-to-br from-navy-900 via-navy-800 to-CareBusiness-900 text-white rounded-3xl shadow-xl p-8 sm:p-10 border border-navy-700"
    >
      <div className="text-center max-w-2xl mx-auto mb-8">
        <span className="bg-CareBusiness-500/20 text-CareBusiness-300 border border-CareBusiness-500/30 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
          Interactive Tool
        </span>
        <h3 className="text-2xl sm:text-3xl font-bold mt-3 mb-2">Care Cost & Hours Estimator</h3>
        <p className="text-navy-200 text-sm">
          Estimate your weekly care costs based on your required care type and estimated hours.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-center bg-navy-950/40 p-6 sm:p-8 rounded-2xl border border-navy-700/50">
        <div className="space-y-6">
          <div>
            <label className="block text-xs font-semibold text-navy-300 uppercase tracking-wider mb-3">
              1. Select Care Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setCareType("personal")}
                className={`py-3 px-2 text-xs font-semibold rounded-xl border transition text-center ${
                  careType === "personal"
                    ? "bg-CareBusiness-600 text-white border-CareBusiness-400 shadow-md"
                    : "bg-navy-900/80 text-navy-300 border-navy-700 hover:border-navy-500"
                }`}
              >
                Personal Care
                <span className="block text-[10px] opacity-75 font-normal">£25.41/hr</span>
              </button>
              <button
                type="button"
                onClick={() => setCareType("companionship")}
                className={`py-3 px-2 text-xs font-semibold rounded-xl border transition text-center ${
                  careType === "companionship"
                    ? "bg-CareBusiness-600 text-white border-CareBusiness-400 shadow-md"
                    : "bg-navy-900/80 text-navy-300 border-navy-700 hover:border-navy-500"
                }`}
              >
                Companionship
                <span className="block text-[10px] opacity-75 font-normal">£25.00/hr</span>
              </button>
              <button
                type="button"
                onClick={() => setCareType("complex")}
                className={`py-3 px-2 text-xs font-semibold rounded-xl border transition text-center ${
                  careType === "complex"
                    ? "bg-CareBusiness-600 text-white border-CareBusiness-400 shadow-md"
                    : "bg-navy-900/80 text-navy-300 border-navy-700 hover:border-navy-500"
                }`}
              >
                Complex Care
                <span className="block text-[10px] opacity-75 font-normal">£32.00/hr</span>
              </button>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-navy-300 uppercase tracking-wider">
                2. Estimated Hours Per Week
              </label>
              <span className="text-lg font-bold text-CareBusiness-400">{hoursPerWeek} hrs/week</span>
            </div>
            <input
              type="range"
              min={4}
              max={40}
              step={1}
              value={hoursPerWeek}
              onChange={(e) => setHoursPerWeek(parseInt(e.target.value))}
              className="w-full h-2 bg-navy-700 rounded-lg appearance-none cursor-pointer accent-CareBusiness-500"
            />
            <div className="flex justify-between text-[11px] text-navy-400 mt-1">
              <span>4 hrs (Lite)</span>
              <span>14 hrs (Part-time)</span>
              <span>40 hrs (Full-time)</span>
            </div>
          </div>
        </div>

        <div className="bg-navy-900/90 p-6 rounded-2xl border border-navy-700 text-center space-y-4">
          <p className="text-xs text-navy-300 uppercase font-semibold tracking-wider">Estimated Care Plan Investment</p>
          <div>
            <span className="text-4xl font-extrabold text-white">£{weeklyCost.toLocaleString()}</span>
            <span className="text-navy-300 text-sm"> / week</span>
          </div>
          <p className="text-xs text-navy-400">
            Est. Monthly: <strong className="text-navy-200">£{monthlyCost.toLocaleString()}</strong> · Based on {hoursPerWeek} hrs @ £{hourlyRate.toFixed(2)}/hr
          </p>
          <Link
            href={`/free-assessment?careType=${careType}&hours=${hoursPerWeek}`}
            className="block w-full bg-CareBusiness-500 hover:bg-CareBusiness-600 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg transition-all text-sm"
          >
            📅 Book Free Assessment For This Plan
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
