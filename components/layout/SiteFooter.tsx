import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin, Facebook, Linkedin, Instagram, ArrowRight } from "lucide-react";
import { SITE, NAV_LINKS, SERVICES } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="bg-navy-950 text-white">
      {/* CTA banner */}
      <div className="relative bg-gradient-to-r from-CareBusiness-600 via-care-500 to-gold-400 overflow-hidden motion-safe:animate-gradient">
        {/* Wave top edge */}
        <div className="absolute top-0 left-0 right-0 rotate-180">
          <svg viewBox="0 0 1440 40" fill="none" className="w-full h-auto">
            <path d="M0 40L1440 40L1440 20C1440 20 1200 0 720 0C240 0 0 20 0 20L0 40Z" fill="rgb(14, 17, 51)" />
          </svg>
        </div>
        <div className="absolute inset-0 opacity-10 dot-grid dot-grid-md" aria-hidden="true" />
        <div className="relative mx-auto max-w-site px-4 sm:px-6 lg:px-8 py-16 pt-20 text-center">
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
            Ready to Arrange Care?
          </h2>
          <p className="mt-3 text-white/80 max-w-xl mx-auto text-lg">
            Speak with our friendly team today for a free, no-obligation care assessment.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/free-assessment"
              className="btn-shimmer pressable-lift inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 font-semibold text-CareBusiness-700 hover:bg-CareBusiness-50 shadow-lg hover:shadow-xl"
            >
              Book a Free Assessment
              <ArrowRight className="h-5 w-5" />
            </Link>
            <a
              href={`tel:${SITE.phone.replace(/\s/g, "")}`}
              className="pressable-lift inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white/30 px-7 py-3.5 font-semibold text-white hover:bg-white/10 hover:border-white/50 backdrop-blur-sm"
            >
              <Phone className="h-5 w-5" />
              {SITE.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* About */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <Image
                src="/care_logo.png"
                alt="Care Business Group"
                width={88}
                height={88}
                sizes="88px"
                className="h-20 w-auto"
              />
              <div>
                <span className="font-display text-lg font-bold block leading-tight">Care Business</span>
                <span className="text-[10px] text-CareBusiness-400 font-semibold tracking-[0.2em] uppercase">Care Group</span>
              </div>
            </div>
            <p className="text-navy-300 text-sm leading-relaxed">
              Person-centred home care delivered with dignity, respect and dependable support.
              Serving Glasgow and surrounding areas.
            </p>
            <div className="mt-5 flex gap-3">
              {[
                { href: SITE.socials.facebook, icon: Facebook, label: "Facebook", hoverBg: "hover:bg-[#1877F2]" },
                { href: SITE.socials.linkedin, icon: Linkedin, label: "LinkedIn", hoverBg: "hover:bg-[#0A66C2]" },
                { href: SITE.socials.instagram, icon: Instagram, label: "Instagram", hoverBg: "hover:bg-gradient-to-br hover:from-[#f09433] hover:via-[#e6683c] hover:to-[#bc1888]" },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className={`pressable-lift h-10 w-10 rounded-xl bg-navy-800 flex items-center justify-center text-navy-400 ${social.hoverBg} hover:text-white hover:shadow-lg`}
                >
                  <social.icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display font-bold text-lg mb-5">Quick Links</h3>
            <ul className="space-y-3">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group text-sm text-navy-300 hover:text-white transition-all duration-200 flex items-center gap-2"
                  >
                    <span className="h-1 w-0 bg-CareBusiness-500 rounded-full group-hover:w-3 transition-all duration-300" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Our Services */}
          <div>
            <h3 className="font-display font-bold text-lg mb-5">Our Services</h3>
            <ul className="space-y-3">
              {SERVICES.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/services/${s.slug}`}
                    className="group text-sm text-navy-300 hover:text-white transition-all duration-200 flex items-center gap-2"
                  >
                    <span className="h-1 w-0 bg-care-500 rounded-full group-hover:w-3 transition-all duration-300" />
                    {s.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-display font-bold text-lg mb-5">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex gap-3 text-sm text-navy-300 group">
                <div className="h-9 w-9 rounded-lg bg-navy-800 group-hover:bg-CareBusiness-600 flex items-center justify-center shrink-0 transition-colors duration-300">
                  <Phone className="h-4 w-4 text-CareBusiness-400 group-hover:text-white transition-colors" />
                </div>
                <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="hover:text-white transition-colors self-center">
                  {SITE.phoneDisplay}
                </a>
              </li>
              <li className="flex gap-3 text-sm text-navy-300 group">
                <div className="h-9 w-9 rounded-lg bg-navy-800 group-hover:bg-CareBusiness-600 flex items-center justify-center shrink-0 transition-colors duration-300">
                  <Mail className="h-4 w-4 text-CareBusiness-400 group-hover:text-white transition-colors" />
                </div>
                <a href={`mailto:${SITE.email}`} className="hover:text-white transition-colors self-center">
                  {SITE.email}
                </a>
              </li>
              <li className="flex gap-3 text-sm text-navy-300 group">
                <div className="h-9 w-9 rounded-lg bg-navy-800 group-hover:bg-CareBusiness-600 flex items-center justify-center shrink-0 transition-colors duration-300">
                  <MapPin className="h-4 w-4 text-CareBusiness-400 group-hover:text-white transition-colors" />
                </div>
                <span className="self-center">{SITE.address}</span>
              </li>
            </ul>
            <div className="mt-6 p-4 rounded-xl bg-navy-900/50 border border-navy-800">
              <p className="text-xs text-navy-300 font-medium">Office Hours</p>
              <p className="text-sm font-semibold text-white mt-1">{SITE.officeHours}</p>
              <p className="text-xs text-navy-300 mt-2">Care Business Group Limited</p>
              <p className="text-xs text-navy-300">Registered in Scotland · Co. No. {SITE.companyNumber}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-navy-800/50">
        <div className="mx-auto max-w-site px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-navy-300">
            &copy; {new Date().getFullYear()} {SITE.name} Limited. Registered in Scotland. Company No. {SITE.companyNumber}. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-5 text-xs text-navy-300">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/cookies" className="hover:text-white transition-colors">Cookie Policy</Link>
            <Link href="/accessibility" className="hover:text-white transition-colors">Accessibility</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms &amp; Conditions</Link>
            <Link href="/complaints" className="hover:text-white transition-colors">Complaints</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

