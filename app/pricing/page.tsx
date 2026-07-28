import type { Metadata } from "next";
import PricingClient from "./PricingClient";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Transparent, competitive pricing for home care, live-in care, and companionship services across Scotland. Our rates start from £25.00/hour.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    title: "Care Pricing | Care Business Group",
    description:
      "Honest, transparent care pricing tailored to your needs. Discover our competitive rates.",
  },
};

export default function PricingPage() {
  return <PricingClient />;
}
