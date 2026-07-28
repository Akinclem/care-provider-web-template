import type { Metadata } from "next";
import { getPublicJobListings } from "@/lib/job-listings";
import CareersClient from "./CareersClient";

export const metadata: Metadata = {
  title: "Careers — Join Our Care Team",
  description:
    "Join Care Business Group as a home care worker, senior carer, or specialist nurse. Competitive pay, paid training, flexible hours, and genuine career progression across Scotland.",
  alternates: {
    canonical: "/careers",
  },
  openGraph: {
    title: "Careers at Care Business Group",
    description:
      "We're hiring compassionate carers across Scotland. Competitive pay, full training, and a supportive team culture.",
  },
};

// Render at request time — page fetches live job listings from DB
export const dynamic = "force-dynamic";

export default async function CareersPage() {
  const jobs = await getPublicJobListings();
  return <CareersClient initialJobs={jobs} />;
}
