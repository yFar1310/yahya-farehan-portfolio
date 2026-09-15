import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site-url";

// Required for `output: "export"`: forces this route to be resolved at
// build time into a static robots.txt file rather than a dynamic handler.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
