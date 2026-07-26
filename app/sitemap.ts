import type { MetadataRoute } from "next";
import { LANDING_SLUGS } from "@/lib/landing-pages";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url;
  const now = new Date();

  const staticPages = [
    "",
    "/mock-interview",
    "/sample-report",
    "/pricing",
    "/company-prep",
    "/colleges",
    "/results",
    "/about",
    "/contact",
    "/faq",
    "/privacy",
    "/terms",
    "/refund",
    "/security"
  ];

  return [
    ...staticPages.map((path) => ({
      url: `${base}${path}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.8
    })),
    ...LANDING_SLUGS.map((slug) => ({
      url: `${base}/${slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.7
    }))
  ];
}
