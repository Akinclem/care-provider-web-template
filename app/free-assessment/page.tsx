import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: "Book a Free Care Assessment | No Obligation",
  description:
    "Arrange a free, no-obligation home care assessment with Care Business Group. We listen, explain your options and help you find the right level of support.",
  alternates: {
    canonical: "/free-assessment",
  },
  openGraph: {
    title: "Book a Free Care Assessment | Care Business Group",
    description:
      "Arrange a free, no-obligation home care assessment. We listen, explain your options and help you find the right level of support in Scotland.",
    images: [{ url: "/images/og-default.jpg", width: 1200, height: 630 }],
  },
};

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "How do I arrange a free care assessment?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Simply complete the short online form on this page or call us directly. A member of our team will contact you to arrange a convenient time to discuss your care needs.",
      },
    },
    {
      "@type": "Question",
      name: "Is the care assessment really free?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Yes, completely. There is no charge for the assessment and no obligation to proceed. It is simply an opportunity to understand your situation and discuss the support options available.",
      },
    },
    {
      "@type": "Question",
      name: "What happens during the care assessment?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "A member of our team will speak with you about the person needing support, their daily routine, the type of help required, preferred times of care, and any particular concerns. We then outline the most appropriate next steps.",
      },
    },
    {
      "@type": "Question",
      name: "How quickly can care start after the assessment?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "This depends on the level of support required and your location, but we aim to be as responsive as possible. If you have an urgent need, please call us directly so we can discuss your situation.",
      },
    },
    {
      "@type": "Question",
      name: "Do you provide home care throughout Scotland?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "We are currently providing care across the Greater Glasgow area, with plans to expand across Scotland. Contact us with your postcode and we will confirm whether we cover your area.",
      },
    },
  ],
};

// This page is "use client" so we export a Server Component wrapper with metadata + JSON-LD
import FreeAssessmentContent from "./FreeAssessmentContent";

export default function FreeAssessmentPage() {
  return (
    <>
      <JsonLd data={FAQ_SCHEMA} />
      <FreeAssessmentContent />
    </>
  );
}
