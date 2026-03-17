import { prisma } from "@/lib/prisma";
import { HomePageClient } from "@/components/home/HomePageClient";

const FALLBACK_TESTIMONIALS = [
  {
    quote: "Zenith Assure gave our family peace of mind. Mum's carer is wonderful — she's become part of the family.",
    name: "Sarah T.",
    relation: "Daughter of client",
    rating: 5,
  },
  {
    quote: "The level of professionalism and compassion from the team has been outstanding. I couldn't recommend them highly enough.",
    name: "James R.",
    relation: "Son of client",
    rating: 5,
  },
  {
    quote: "After Dad's stroke, we didn't know where to turn. Zenith Assure handled everything with such care and efficiency.",
    name: "Priya K.",
    relation: "Daughter of client",
    rating: 5,
  },
];

export default async function HomePage() {
  const dbReviews = await prisma.review.findMany({
    where: { approved: true },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    take: 3,
  });

  const testimonials = dbReviews.length > 0
    ? dbReviews.map((r) => ({
      quote: r.content,
      name: r.reviewerName,
      relation: r.relationship,
      rating: r.rating,
    }))
    : FALLBACK_TESTIMONIALS;

  return <HomePageClient testimonials={testimonials} />;
}
