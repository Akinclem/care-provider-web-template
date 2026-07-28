import type { Metadata } from "next";
import { SITE } from "@/lib/constants";
import { AboutPageClient } from "@/app/about/AboutPageClient";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn more about Care Business Group, our values, our approach to person-centred care, and our commitment to dignity, respect and quality support.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About Care Business Group",
    description:
      "Our values, story and approach to person-centred home care in Glasgow and surrounding areas.",
  },
};

const VALUES = [
  { icon: "Heart", title: "Dignity", desc: "We treat every person with respect, sensitivity and compassion.", gradient: "from-peak-500 to-sunset-500" },
  { icon: "Users", title: "Independence", desc: "We support people to maintain as much choice, control and independence as possible.", gradient: "from-care-500 to-care-600" },
  { icon: "Eye", title: "Compassion", desc: "We believe care should be kind, attentive and human.", gradient: "from-CareBusiness-600 to-care-500" },
  { icon: "Shield", title: "Integrity", desc: "We aim to communicate honestly, act responsibly and maintain high standards.", gradient: "from-CareBusiness-500 to-CareBusiness-600" },
  { icon: "Clock", title: "Responsiveness", desc: "We understand that needs can change, so we remain flexible and attentive to what each person requires.", gradient: "from-gold-400 to-sunset-500" },
  { icon: "Award", title: "Quality", desc: "We are committed to continuous improvement and to delivering support that is safe, organised and person-centred.", gradient: "from-gold-400 to-sunset-500" },
];

const TIMELINE = [
  { year: "March 2026", desc: "Care Business Group Limited incorporated in Scotland (Company No. 12345678), established with a clear purpose: to provide person-centred home care that people and families can rely on." },
  { year: "Establishing our foundations", desc: "Building our team, care policies, practices and compliance framework to prepare for regulated service delivery." },
  { year: "Looking ahead", desc: "As we grow, our priority is to do so carefully and responsibly, maintaining high standards and developing trusted relationships with the people we support." },
];

const TEAM_STRUCTURE = [
  { role: "Director / Provider", accent: "from-navy-700 to-navy-900", width: "max-w-[320px]" },
  { role: "Registered Manager", accent: "from-CareBusiness-600 to-CareBusiness-700", width: "max-w-[400px]" },
  { role: "Quality Assurance Manager", accent: "from-CareBusiness-500 to-CareBusiness-600", width: "max-w-[460px]" },
  { role: "Deputy Manager", accent: "from-care-500 to-care-600", width: "max-w-[500px]" },
  { role: "Care Coordinators", accent: "from-care-500 to-care-600", width: "max-w-[550px]" },
  { role: "Care Workers", accent: "from-sunset-500 to-sunset-600", width: "max-w-[720px]" },
];

export default function AboutPage() {
  return (
    <AboutPageClient
      values={VALUES}
      timeline={TIMELINE}
      teamStructure={TEAM_STRUCTURE}
      siteName={SITE.name}
      tagline={SITE.tagline}
    />
  );
}
