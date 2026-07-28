"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, Quote } from "lucide-react";

interface Testimonial {
  quote: string;
  name: string;
  relation: string;
  rating: number;
}

interface TestimonialCarouselProps {
  testimonials: Testimonial[];
  autoPlayInterval?: number;
}

export function TestimonialCarousel({
  testimonials,
  autoPlayInterval = 6000,
}: TestimonialCarouselProps) {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  const next = useCallback(() => {
    setDirection(1);
    setCurrent((c) => (c + 1) % testimonials.length);
  }, [testimonials.length]);

  const prev = useCallback(() => {
    setDirection(-1);
    setCurrent((c) => (c - 1 + testimonials.length) % testimonials.length);
  }, [testimonials.length]);

  useEffect(() => {
    if (isPaused || reduceMotion) return;
    const interval = setInterval(next, autoPlayInterval);
    return () => clearInterval(interval);
  }, [isPaused, reduceMotion, next, autoPlayInterval]);

  const variants = {
    enter: (dir: number) => ({ x: reduceMotion ? 0 : dir > 0 ? 48 : -48, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: reduceMotion ? 0 : dir > 0 ? -48 : 48, opacity: 0 }),
  };

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Cards display — show all 3 on desktop, carousel on mobile */}
      <div className="hidden md:grid md:grid-cols-3 gap-6">
        {testimonials.map((t, i) => (
          <motion.div
            key={t.name}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: reduceMotion ? 0 : i * 0.05, duration: reduceMotion ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="group bg-navy-900/50 backdrop-blur rounded-2xl p-7 border border-navy-800 hover:border-CareBusiness-500/40 transition-all duration-500 hover:bg-navy-800/60"
          >
            <Quote className="h-8 w-8 text-CareBusiness-500/30 mb-4" />
            <div className="flex gap-1 text-gold-400 mb-5">
              {[...Array(t.rating)].map((_, j) => (
                <motion.div
                  key={j}
                  initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
                  whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: reduceMotion ? 0 : i * 0.05 + j * 0.03, duration: reduceMotion ? 0 : 0.22 }}
                >
                  <Star className="h-5 w-5 fill-current" />
                </motion.div>
              ))}
            </div>
            <p className="text-navy-200 leading-relaxed text-[15px] text-justify">&ldquo;{t.quote}&rdquo;</p>
            <div className="mt-6 pt-5 border-t border-navy-800 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-CareBusiness-500 to-care-500 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-CareBusiness-500/20">
                {t.name[0]}
              </div>
              <div>
                <p className="font-semibold text-white">{t.name}</p>
                <p className="text-sm text-navy-400">{t.relation}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Mobile carousel */}
      <div className="md:hidden relative overflow-hidden">
        <div className="min-h-[320px] relative">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={current}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="bg-navy-900/50 backdrop-blur rounded-2xl p-7 border border-navy-800"
            >
              <Quote className="h-8 w-8 text-CareBusiness-500/30 mb-4" />
              <div className="flex gap-1 text-gold-400 mb-5">
                {[...Array(testimonials[current].rating)].map((_, j) => (
                  <Star key={j} className="h-5 w-5 fill-current" />
                ))}
              </div>
              <p className="text-navy-200 leading-relaxed text-[15px] text-justify">
                &ldquo;{testimonials[current].quote}&rdquo;
              </p>
              <div className="mt-6 pt-5 border-t border-navy-800 flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-CareBusiness-500 to-care-500 flex items-center justify-center text-white font-bold text-sm">
                  {testimonials[current].name[0]}
                </div>
                <div>
                  <p className="font-semibold text-white">{testimonials[current].name}</p>
                  <p className="text-sm text-navy-400">{testimonials[current].relation}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mobile nav controls */}
        <div className="flex items-center justify-center gap-4 mt-6">
          <button
            onClick={prev}
            className="h-11 w-11 rounded-full bg-navy-800 flex items-center justify-center text-white hover:bg-CareBusiness-600 transition-colors"
            aria-label="Previous testimonial"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex gap-2">
            {testimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => { setDirection(i > current ? 1 : -1); setCurrent(i); }}
                className={`h-3 rounded-full transition-all duration-300 ${
                  i === current ? "w-8 bg-CareBusiness-500" : "w-3 bg-navy-700 hover:bg-navy-600"
                }`}
                aria-label={`Go to testimonial ${i + 1}`}
              />
            ))}
          </div>
          <button
            onClick={next}
            className="h-11 w-11 rounded-full bg-navy-800 flex items-center justify-center text-white hover:bg-CareBusiness-600 transition-colors"
            aria-label="Next testimonial"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
