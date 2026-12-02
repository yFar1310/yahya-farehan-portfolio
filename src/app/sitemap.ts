import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";
import { portfolioData } from "@/data/portfolio";

// Required for `output: "export"`: forces this route to be resolved at
// build time into a static sitemap.xml file rather than a dynamic handler.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "monthly",
      priority: 1,
    },
    ...portfolioData.projects.items
      .filter((project) => project.visibility === "published")
      .map((project) => ({
        url: `${SITE_URL}/projects/${project.slug}/`,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })),
  ];
}
