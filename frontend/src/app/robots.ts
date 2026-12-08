import type { MetadataRoute } from "next";
import { absoluteUrl, SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Only the public HTTPS domain is indexable; local and preview builds are not.
  if (!SITE_URL.startsWith("https://"))
    return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // The cart, searches, sorting and pagination stay crawlable so crawlers
      // can read their `noindex, follow` tag: a page blocked here cannot be
      // seen as noindex and may still be listed without its content.
      disallow: ["/api/"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE_URL,
  };
}
