import type { Metadata } from "next";
import ContactClient from "./ContactClient";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with Care Business Group. Call us on +44 (0) 20 7123 4567 or +44 (0) 20 7123 4568, email info@carebusiness.com, or fill out our contact form. We respond within 24 hours.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact Care Business Group",
    description:
      "Enquire about home care services, careers, or general questions. Call +44 (0) 20 7123 4567 or +44 (0) 20 7123 4568 or use our online form.",
  },
};

export default function ContactPage() {
  return <ContactClient />;
}
