import type { Metadata } from "next";
import WhyUsClient from "./WhyUsClient";

export const metadata: Metadata = {
  title: "Why Choose Us",
  description:
    "Find out why families across Scotland trust Care Business Group — Care Inspectorate registered, SSSC-compliant staff, transparent pricing, and a genuine commitment to quality home care.",
  alternates: {
    canonical: "/why-us",
  },
  openGraph: {
    title: "Why Choose Care Business Group",
    description:
      "Care Inspectorate registered, fully trained staff, transparent pricing, and person-centred care planning. Discover the Care Business difference.",
  },
};

export default function WhyUsPage() {
  return <WhyUsClient />;
}
