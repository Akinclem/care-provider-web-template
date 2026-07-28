"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Menu, X, ChevronRight } from "lucide-react";
import { SITE, NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { ScrollProgress } from "@/components/ui/ScrollProgress";

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <ScrollProgress />

      {/* Rainbow accent bar */}
      <div className="rainbow-bar h-[3px]" />

      {/* Main nav */}
      <header
        className={cn(
          "sticky top-0 z-50 transition-[background-color,box-shadow,border-color,backdrop-filter] duration-300",
          scrolled
            ? "bg-white/70 backdrop-blur-xl shadow-lg shadow-navy-900/5 border-b border-white/50"
            : "bg-white/60 backdrop-blur-md border-b border-CareBusiness-100"
        )}
      >
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8">
          <div className={cn(
            "flex items-center justify-between transition-[height] duration-300 ease-out",
            scrolled ? "h-16" : "h-20 lg:h-24"
          )}>
            {/* Logo */}
            <Link href="/" className="flex items-center group shrink-0">
              <Image
                src="/care_logo.png"
                alt="Care Business Group"
                width={180}
                height={152}
                sizes="(max-width: 640px) 100px, (max-width: 1024px) 140px, 180px"
                className={cn(
                  "w-auto transition-[height,transform] duration-300 ease-out motion-safe:group-hover:scale-[1.03]",
                  scrolled ? "h-10 xl:h-12" : "h-12 lg:h-14 xl:h-16"
                )}
                priority
              />
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center justify-center flex-1 mx-3 xl:mx-5">
              <div className="flex items-center gap-1">
                {NAV_LINKS.map((link) => {
                  const isActive = pathname === link.href ||
                    (link.href !== "/" && pathname.startsWith(link.href));
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={cn(
                        "relative px-2.5 xl:px-4 py-2.5 text-sm xl:text-[15px] font-semibold tracking-wide rounded-lg transition-[background-color,color,box-shadow,border-color] duration-200 whitespace-nowrap active:scale-[0.98]",
                        isActive
                          ? "text-CareBusiness-700 bg-white/80 shadow-sm border border-white/50 drop-shadow-sm"
                          : "text-navy-900 drop-shadow-[0_0_8px_rgba(255,255,255,0.8)] hover:text-CareBusiness-700 hover:bg-white/80"
                      )}
                    >
                      {link.label}
                      {/* Active indicator line */}
                      {isActive && (
                          <motion.div
                            layoutId="nav-active"
                            className="absolute bottom-0 left-2 right-2 h-0.5 bg-gradient-to-r from-CareBusiness-500 to-care-500 rounded-full"
                            transition={reduceMotion ? { duration: 0 } : { type: "spring", duration: 0.35, bounce: 0.18 }}
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            </nav>

            {/* CTA */}
            <div className="hidden lg:flex items-center gap-2 xl:gap-3">
              <Link
                href="/free-assessment"
                className="btn-shimmer pressable-lift inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-4 xl:px-5 py-2.5 text-sm font-semibold text-white hover:from-CareBusiness-600 hover:to-CareBusiness-700 shadow-md shadow-CareBusiness-500/20 hover:shadow-lg hover:shadow-CareBusiness-500/30"
              >
                Free Assessment
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Mobile toggle */}
            <button
              onClick={() => setOpen(!open)}
              className="lg:hidden p-2.5 text-navy-900 drop-shadow-[0_0_8px_rgba(255,255,255,0.8)] hover:bg-white/80 rounded-lg transition-colors"
              aria-label="Toggle menu"
            >
              <AnimatePresence mode="wait">
                {open ? (
                  <motion.div
                    key="close"
                    initial={{ scale: 0.92, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.92, opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.14, ease: [0.23, 1, 0.32, 1] }}
                  >
                    <X className="h-6 w-6" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ scale: 0.92, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.92, opacity: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.14, ease: [0.23, 1, 0.32, 1] }}
                  >
                    <Menu className="h-6 w-6" />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: reduceMotion ? 0 : -8, scale: reduceMotion ? 1 : 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: reduceMotion ? 0 : -8, scale: reduceMotion ? 1 : 0.98 }}
              transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="lg:hidden absolute left-0 right-0 top-full overflow-hidden shadow-xl shadow-navy-950/10"
            >
              <nav className="border-t border-CareBusiness-100 bg-white px-4 py-4 space-y-1">
                {NAV_LINKS.map((link, i) => {
                  const isActive = pathname === link.href ||
                    (link.href !== "/" && pathname.startsWith(link.href));
                  return (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: reduceMotion ? 0 : i * 0.035, duration: reduceMotion ? 0 : 0.18, ease: [0.23, 1, 0.32, 1] }}
                    >
                      <Link
                        href={link.href}
                        className={cn(
                          "flex items-center justify-between px-4 py-3 text-base font-medium rounded-lg transition-colors active:scale-[0.98]",
                          isActive
                            ? "text-CareBusiness-600 bg-CareBusiness-50"
                            : "text-navy-700 hover:text-CareBusiness-600 hover:bg-CareBusiness-50"
                        )}
                      >
                        {link.label}
                        <ChevronRight className="h-4 w-4 text-navy-300" />
                      </Link>
                    </motion.div>
                  );
                })}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduceMotion ? 0 : NAV_LINKS.length * 0.035 + 0.05, duration: reduceMotion ? 0 : 0.18, ease: [0.23, 1, 0.32, 1] }}
                  className="pt-4 border-t border-CareBusiness-100 mt-3 space-y-3 px-4"
                >
                  <Link
                    href="/free-assessment"
                    className="btn-shimmer block text-center rounded-lg bg-gradient-to-r from-CareBusiness-500 to-CareBusiness-600 px-5 py-3.5 text-base font-semibold text-white shadow-md"
                  >
                    Book a Free Assessment
                  </Link>
                </motion.div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}

