import type { Metadata } from "next";
import { SITE } from "@/lib/constants";
import { AboutPageClient } from "@/app/about/AboutPageClient";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Zenith Assure Care Group — our mission, values, and commitment to delivering outstanding home care across Scotland.",
};

const VALUES = [
  { icon: "Heart", title: "Compassion", desc: "Kindness and empathy are at the heart of everything we do.", gradient: "from-peak-500 to-sunset-500" },
  { icon: "Shield", title: "Integrity", desc: "We are honest, transparent, and accountable in all our actions.", gradient: "from-zenith-500 to-zenith-600" },
  { icon: "Award", title: "Excellence", desc: "We strive for the highest standards in every aspect of care delivery.", gradient: "from-gold-400 to-sunset-500" },
  { icon: "Users", title: "Respect", desc: "We treat every individual with dignity, honoring their choices and independence.", gradient: "from-care-500 to-care-600" },
  { icon: "Target", title: "Reliability", desc: "Families depend on us. We show up, on time, every time.", gradient: "from-sunset-500 to-peak-500" },
  { icon: "Eye", title: "Person-Centred", desc: "Care is built around the individual — never a one-size-fits-all approach.", gradient: "from-zenith-600 to-care-500" },
];

const TIMELINE = [
  { year: "Founded", desc: "Zenith Assure Care Group was established with a vision to transform home care delivery across Scotland." },
  { year: "Care Inspectorate Registered", desc: "Achieved full registration with the Care Inspectorate and SSSC, meeting all regulatory standards for quality and safety." },
  { year: "Growing", desc: "Expanded our team of skilled carers to support hundreds of families across Scotland." },
  { year: "Today", desc: "Continuing to grow and innovate, delivering outstanding care that helps people live well at home." },
];

const TEAM_STRUCTURE = [
  { role: "Director / Provider", accent: "from-navy-700 to-navy-900", width: "max-w-[200px]" },
  { role: "Operations Manager", accent: "from-zenith-600 to-zenith-700", width: "max-w-[280px]" },
  { role: "Registered Service Manager", accent: "from-zenith-500 to-zenith-600", width: "max-w-[380px]" },
  { role: "Deputy Manager / Team Leaders", accent: "from-peak-500 to-peak-600", width: "max-w-[490px]" },
  { role: "Senior Support Workers", accent: "from-care-500 to-care-600", width: "max-w-[600px]" },
  { role: "Support Workers / Care Assistants", accent: "from-sunset-500 to-sunset-600", width: "max-w-[720px]" },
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
