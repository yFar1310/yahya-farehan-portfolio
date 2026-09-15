import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

// Required for `output: "export"`: forces this route to be resolved at
// build time into a static sitemap.xml file rather than a dynamic handler.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
