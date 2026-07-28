import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SERVICES } from "@/lib/constants";

const BASE_URL = "https://www.carebusiness.com";

// Always generate a fresh sitemap at request time
export const dynamic = "force-dynamic";

/** Resolve or reject after `ms` milliseconds */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error("timeout")), ms)
    ),
  ]);
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // ── Static routes ──────────────────────────────────────────────────────────
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: BASE_URL,                            priority: 1.0, changeFrequency: "weekly"  as const, lastModified: now },
    { url: `${BASE_URL}/llms.txt`,             priority: 1.0, changeFrequency: "weekly"  as const, lastModified: now },
    { url: `${BASE_URL}/llms-full.txt`,        priority: 1.0, changeFrequency: "weekly"  as const, lastModified: now },
    { url: `${BASE_URL}/services`,              priority: 0.9, changeFrequency: "weekly"  as const, lastModified: now },
    { url: `${BASE_URL}/about`,                 priority: 0.8, changeFrequency: "monthly" as const, lastModified: now },
    { url: `${BASE_URL}/why-us`,                priority: 0.8, changeFrequency: "monthly" as const, lastModified: now },
    { url: `${BASE_URL}/free-assessment`,       priority: 0.9, changeFrequency: "monthly" as const, lastModified: now },
    { url: `${BASE_URL}/contact`,               priority: 0.8, changeFrequency: "monthly" as const, lastModified: now },
    { url: `${BASE_URL}/blog`,                  priority: 0.8, changeFrequency: "weekly"  as const, lastModified: now },
    { url: `${BASE_URL}/careers`,               priority: 0.7, changeFrequency: "weekly"  as const, lastModified: now },
    { url: `${BASE_URL}/pricing`,               priority: 0.7, changeFrequency: "monthly" as const, lastModified: now },
    { url: `${BASE_URL}/reviews`,               priority: 0.6, changeFrequency: "monthly" as const, lastModified: now },
    { url: `${BASE_URL}/privacy`,               priority: 0.3, changeFrequency: "yearly"  as const, lastModified: now },
    { url: `${BASE_URL}/terms`,                 priority: 0.3, changeFrequency: "yearly"  as const, lastModified: now },
    { url: `${BASE_URL}/cookies`,               priority: 0.3, changeFrequency: "yearly"  as const, lastModified: now },
    { url: `${BASE_URL}/accessibility`,         priority: 0.3, changeFrequency: "yearly"  as const, lastModified: now },
    { url: `${BASE_URL}/complaints`,            priority: 0.3, changeFrequency: "yearly"  as const, lastModified: now },
  ];

  // ── Service detail pages ───────────────────────────────────────────────────
  const serviceRoutes: MetadataRoute.Sitemap = SERVICES.map((s) => ({
    url: `${BASE_URL}/services/${s.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  // ── Published blog posts ───────────────────────────────────────────────────
  let blogRoutes: MetadataRoute.Sitemap = [];
  try {
    const posts = await withTimeout(
      prisma.blogPost.findMany({
        where: { published: true },
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
      5000 // bail after 5 s if DB is unreachable
    );
    blogRoutes = posts.map((p) => ({
      url: `${BASE_URL}/blog/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly",
      priority: 0.65,
    }));
  } catch {
    // DB unavailable at build/request time — serve sitemap without blog routes
  }

  return [...staticRoutes, ...serviceRoutes, ...blogRoutes];
}

