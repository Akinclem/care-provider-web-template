import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin, Facebook, Linkedin, Instagram, ArrowRight } from "lucide-react";
import { SITE, NAV_LINKS, SERVICES } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="bg-navy-950 text-white">
      {/* CTA banner */}
      <div className="relative bg-gradient-to-r from-zenith-600 via-care-500 to-gold-400 overflow-hidden animate-gradient">
        {/* Wave top edge */}
        <div className="absolute top-0 left-0 right-0 rotate-180">
          <svg viewBox="0 0 1440 40" fill="none" className="w-full h-auto">
            <path d="M0 40L1440 40L1440 20C1440 20 1200 0 720 0C240 0 0 20 0 20L0 40Z" fill="rgb(14, 17, 51)" />
          </svg>
        </div>
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 pt-20 text-center">
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
            Ready to Arrange Care?
          </h2>
          <p className="mt-3 text-white/80 max-w-xl mx-auto text-lg">
            Speak with our friendly team today for a free, no-obligation care assessment.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/contact"
              className="btn-shimmer inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-3.5 font-semibold text-zenith-700 hover:bg-zenith-50 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
            >
              Request a Callback
              <ArrowRight className="h-5 w-5" />
            </Link>
            <a
              href={`tel:${SITE.phone.replace(/\s/g, "")}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white/30 px-7 py-3.5 font-semibold text-white hover:bg-white/10 hover:border-white/50 transition-all backdrop-blur-sm"
            >
              <Phone className="h-5 w-5" />
              {SITE.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Main footer */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* About */}
          <div>
            <div className="flex items-center gap-3 mb-5">
              <Image
                src="/zenith_logo.png"
                alt="Zenith Assure Care Group"
                width={88}
                height={88}
                className="h-20 w-auto"
              />
              <div>
                <span className="font-display text-lg font-bold block leading-tight">Zenith Assure</span>
                <span className="text-[10px] text-zenith-400 font-semibold tracking-[0.2em] uppercase">Care Group</span>
              </div>
            </div>
            <p className="text-navy-300 text-sm leading-relaxed">
              {SITE.tagline}. We deliver compassionate, person-centred home care
              across Scotland. Care Inspectorate registered and fully insured.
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
                  className={`h-10 w-10 rounded-xl bg-navy-800 flex items-center justify-center text-navy-400 ${social.hoverBg} hover:text-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg`}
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
                    <span className="h-1 w-0 bg-zenith-500 rounded-full group-hover:w-3 transition-all duration-300" />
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
                <div className="h-9 w-9 rounded-lg bg-navy-800 group-hover:bg-zenith-600 flex items-center justify-center shrink-0 transition-colors duration-300">
                  <Phone className="h-4 w-4 text-zenith-400 group-hover:text-white transition-colors" />
                </div>
                <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="hover:text-white transition-colors self-center">
                  {SITE.phone}
                </a>
              </li>
              <li className="flex gap-3 text-sm text-navy-300 group">
                <div className="h-9 w-9 rounded-lg bg-navy-800 group-hover:bg-zenith-600 flex items-center justify-center shrink-0 transition-colors duration-300">
                  <Mail className="h-4 w-4 text-zenith-400 group-hover:text-white transition-colors" />
                </div>
                <a href={`mailto:${SITE.email}`} className="hover:text-white transition-colors self-center">
                  {SITE.email}
                </a>
              </li>
              <li className="flex gap-3 text-sm text-navy-300 group">
                <div className="h-9 w-9 rounded-lg bg-navy-800 group-hover:bg-zenith-600 flex items-center justify-center shrink-0 transition-colors duration-300">
                  <MapPin className="h-4 w-4 text-zenith-400 group-hover:text-white transition-colors" />
                </div>
                <span className="self-center">{SITE.address}</span>
              </li>
            </ul>
            <div className="mt-6 p-4 rounded-xl bg-navy-900/50 border border-navy-800 space-y-3">
              <div className="flex items-center gap-3">
                <Image
                  src="/images/logos/care-inspectorate.svg"
                  alt="Care Inspectorate"
                  width={120}
                  height={40}
                  className="rounded"
                />
                <div>
                  <p className="text-xs text-navy-400 font-medium">Registration</p>
                  <p className="text-sm font-semibold text-white">{SITE.careInspectorateNumber}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Image
                  src="/images/logos/sssc.svg"
                  alt="SSSC"
                  width={100}
                  height={40}
                  className="rounded"
                />
                <div>
                  <p className="text-xs text-navy-400 font-medium">SSSC Registered</p>
                  <p className="text-sm font-semibold text-white">{SITE.ssscNumber}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-navy-800/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-xs text-navy-500">
            &copy; {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
          <div className="flex gap-5 text-xs text-navy-500">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link href="/accessibility" className="hover:text-white transition-colors">Accessibility</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
