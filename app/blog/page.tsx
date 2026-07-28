import type { Metadata } from "next";
import BlogPageClient from "./BlogPageClient";

export const metadata: Metadata = {
    title: "Blog — Care Advice, News & Guides",
    description:
        "Helpful articles, care advice, and industry news from Care Business Group. Guidance for families navigating home care, dementia support, and carer wellbeing.",
    alternates: {
        canonical: "/blog",
    },
    openGraph: {
        title: "Blog | Care Business Group",
        description:
            "Care advice, family support guides, and industry news from Scotland's trusted home care provider.",
    },
};

export const dynamic = "force-dynamic";

export default function BlogPage() {
    return <BlogPageClient />;
}
