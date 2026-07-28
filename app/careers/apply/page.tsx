import type { Metadata } from "next";
import { getPublicJobListings } from "@/lib/job-listings";
import ApplyClient from "./ApplyClient";

export const metadata: Metadata = {
    title: "Apply Now",
    description:
        "Apply for a care role at Care Business Group. Complete our online application form — we review every application within 48 hours.",
    alternates: {
        canonical: "/careers/apply",
    },
    robots: { index: false, follow: true },
};

// Render at request time — page fetches live job listings from DB
export const dynamic = "force-dynamic";

export default async function ApplyPage() {
    const jobs = await getPublicJobListings();
    return <ApplyClient initialJobs={jobs} />;
}
