"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Phone, ChevronRight } from "lucide-react";
import { SITE, NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { ScrollProgress } from "@/components/ui/ScrollProgress";

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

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

      {/* Top bar */}
      <div className="hidden lg:block bg-navy-950 text-white text-xs">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between h-9">
          <p className="text-navy-300">
            {SITE.tagline} &mdash; Care Inspectorate Registered &amp; SSSC Regulated
          </p>
          <div className="flex items-center gap-5">
            <a href={`mailto:${SITE.email}`} className="text-navy-300 hover:text-white transition-colors">
              {SITE.email}
            </a>
            <a
              href={`tel:${SITE.phone.replace(/\s/g, "")}`}
              className="flex items-center gap-1.5 font-semibold text-gold-300 hover:text-gold-400 transition-colors"
            >
              <Phone className="h-3 w-3" />
              {SITE.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Rainbow accent bar */}
      <div className="rainbow-bar h-[3px]" />

      {/* Main nav */}
      <header
        className={cn(
          "sticky top-0 z-50 transition-all duration-500",
          scrolled
            ? "bg-white/98 backdrop-blur-md shadow-lg shadow-navy-900/5"
            : "bg-white/95 backdrop-blur border-b border-zenith-100"
        )}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className={cn(
            "flex items-center justify-between transition-all duration-500",
            scrolled ? "h-20" : "h-32"
          )}>
            {/* Logo */}
            <Link href="/" className="flex items-center group shrink-0">
              <Image
                src="/zenith_logo.png"
                alt="Zenith Assure Care Group"
                width={180}
                height={152}
                className={cn(
                  "w-auto transition-all duration-500 group-hover:scale-105",
                  scrolled ? "h-16" : "h-28"
                )}
                priority
              />
            </Link>

            {/* Desktop nav */}
            <nav className="hidden lg:flex items-center justify-center flex-1 mx-6">
              <div className="flex items-center gap-1">
                {NAV_LINKS.map((link) => {
                  const isActive = pathname === link.href ||
                    (link.href !== "/" && pathname.startsWith(link.href));
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={cn(
                        "relative px-5 py-2.5 text-[15px] font-bold rounded-lg transition-all duration-200 whitespace-nowrap",
                        isActive
                          ? "text-zenith-600 bg-zenith-50/80"
                          : "text-navy-700 hover:text-zenith-600 hover:bg-zenith-50/80"
                      )}
                    >
                      {link.label}
                      {/* Active indicator line */}
                      {isActive && (
                        <motion.div
                          layoutId="nav-active"
                          className="absolute bottom-0 left-2 right-2 h-0.5 bg-gradient-to-r from-zenith-500 to-care-500 rounded-full"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            </nav>

            {/* CTA */}
            <div className="hidden lg:flex items-center gap-3">
              <a
                href={`tel:${SITE.phone.replace(/\s/g, "")}`}
                className="flex items-center gap-1.5 text-sm font-semibold text-navy-700 hover:text-zenith-600 transition-colors"
              >
                <div className="h-8 w-8 rounded-full bg-zenith-100 flex items-center justify-center group">
                  <Phone className="h-4 w-4 text-zenith-600" />
                </div>
                {SITE.phone}
              </a>
              <Link
                href="/contact"
                className="btn-shimmer inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-zenith-500 to-zenith-600 px-6 py-2.5 text-sm font-semibold text-white hover:from-zenith-600 hover:to-zenith-700 transition-all shadow-md shadow-zenith-500/20 hover:shadow-lg hover:shadow-zenith-500/30 hover:-translate-y-0.5"
              >
                Free Assessment
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Mobile toggle */}
            <button
              onClick={() => setOpen(!open)}
              className="lg:hidden p-2.5 text-navy-700 hover:bg-zenith-50 rounded-lg transition-colors"
              aria-label="Toggle menu"
            >
              <AnimatePresence mode="wait">
                {open ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <X className="h-6 w-6" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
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
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
              className="lg:hidden overflow-hidden"
            >
              <nav className="border-t border-zenith-100 bg-white px-4 py-4 space-y-1">
                {NAV_LINKS.map((link, i) => {
                  const isActive = pathname === link.href ||
                    (link.href !== "/" && pathname.startsWith(link.href));
                  return (
                    <motion.div
                      key={link.href}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Link
                        href={link.href}
                        className={cn(
                          "flex items-center justify-between px-4 py-3 text-base font-medium rounded-lg transition-colors",
                          isActive
                            ? "text-zenith-600 bg-zenith-50"
                            : "text-navy-700 hover:text-zenith-600 hover:bg-zenith-50"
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
                  transition={{ delay: NAV_LINKS.length * 0.05 + 0.1 }}
                  className="pt-4 border-t border-zenith-100 mt-3 space-y-3 px-4"
                >
                  <a
                    href={`tel:${SITE.phone.replace(/\s/g, "")}`}
                    className="flex items-center gap-2 text-base font-semibold text-zenith-600"
                  >
                    <Phone className="h-5 w-5" />
                    {SITE.phone}
                  </a>
                  <Link
                    href="/contact"
                    className="block text-center rounded-lg bg-gradient-to-r from-zenith-500 to-zenith-600 px-5 py-3.5 text-base font-semibold text-white shadow-md"
                  >
                    Get a Free Assessment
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
