import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { HomePageClient } from "@/components/home/HomePageClient";

export const metadata: Metadata = {
  alternates: {
    canonical: "https://www.carebusiness.com/",
  },
};

// Pure SSG — 100% static HTML served directly from Netlify Edge CDN (0ms TTFB)
export const dynamic = "force-static";

const DEFAULT_TESTIMONIALS = [
  {
    quote: "Care Business Group provided exceptional support for my mother. The carers are punctual, compassionate, and attentive.",
    name: "Margaret S.",
    relation: "Family Member, Glasgow",
    rating: 5,
  },
  {
    quote: "Professional, reliable, and deeply respectful home care service. They tailored everything around our family routine.",
    name: "David K.",
    relation: "Client Relative, Paisley",
    rating: 5,
  },
  {
    quote: "The live-in care service gave us total peace of mind. Highly recommend CareBusiness to anyone seeking quality care in Scotland.",
    name: "Eleanor B.",
    relation: "Client, East Kilbride",
    rating: 5,
  },
];

export default async function HomePage() {
  let testimonials = DEFAULT_TESTIMONIALS;

  try {
    const dbReviews = await prisma.review.findMany({
      where: { approved: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 3,
    });

    if (dbReviews.length > 0) {
      testimonials = dbReviews.map((r) => ({
        quote: r.content,
        name: r.reviewerName,
        relation: r.relationship,
        rating: r.rating,
      }));
    }
  } catch {
    // Fallback to default testimonials if DB unavailable during static build
  }

  return <HomePageClient testimonials={testimonials} />;
}
