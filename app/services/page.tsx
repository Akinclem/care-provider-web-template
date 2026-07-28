import type { Metadata } from "next";
import ServicesPageClient from "./ServicesPageClient";

export const metadata: Metadata = {
  title: "Our Care Services",
  description:
    "Explore Care Business Group's range of professional home care services — domiciliary care, live-in care, dementia care, complex nursing, respite care, and supported living across Scotland.",
  alternates: {
    canonical: "/services",
  },
  openGraph: {
    title: "Our Care Services | Care Business Group",
    description:
      "Professional home care services tailored to your needs — from daily support to specialist nursing. Care Inspectorate registered.",
  },
};

export default function ServicesPage() {
  return <ServicesPageClient />;
}
