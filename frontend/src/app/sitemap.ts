import type { MetadataRoute } from "next";
import { fetchProducts } from "@/lib/catalog";
import { productCategories } from "@/lib/product-categories";
import { absoluteUrl, LEGAL_PAGES, LEGAL_UPDATED_AT } from "@/lib/site";
import type { Product } from "@/types/product";

// Regenerated at most every hour so new Sanity products appear without a deploy.
export const revalidate = 3600;

// Next.js writes these URLs into the XML as-is, so a raw "&" (Sanity image
// URLs carry "?w=1200&fit=max&auto=format") makes Google reject the whole
// sitemap with a parse error.
const XML_ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};
const xmlUrl = (url: string) => url.replace(/[&<>"']/g, (c) => XML_ENTITIES[c]);

/**
 * Google ignores changefreq and priority but uses <lastmod> to decide what to
 * recrawl, as long as it is accurate: listing pages take the date of their
 * most recently edited product in Sanity.
 */
const latest = (products: Product[]) => {
  const dates = products.map((p) => p.updatedAt).filter((d): d is string => !!d);
  return dates.length ? { lastModified: dates.sort().at(-1) } : {};
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await fetchProducts({ per_page: "1000" })
    .then((r) => r.products)
    .catch(() => []);
  return [
    { url: absoluteUrl("/"), ...latest(products), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/tienda"), ...latest(products), changeFrequency: "daily", priority: 0.9 },
    ...productCategories.map((c) => ({
      url: xmlUrl(absoluteUrl(`/tienda?categoria=${c.value}`)),
      ...latest(products.filter((p) => p.categories.some((pc) => pc.slug === c.value))),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: xmlUrl(absoluteUrl(`/producto/${p.slug}`)),
      ...(p.updatedAt ? { lastModified: p.updatedAt } : {}),
      changeFrequency: "weekly" as const,
      priority: 0.7,
      ...(p.image ? { images: [xmlUrl(p.image)] } : {}),
    })),
    { url: absoluteUrl("/nosotros"), changeFrequency: "yearly", priority: 0.5 },
    { url: absoluteUrl("/contacto"), changeFrequency: "yearly", priority: 0.4 },
    ...LEGAL_PAGES.map((page) => ({
      url: absoluteUrl(page.href),
      lastModified: LEGAL_UPDATED_AT,
      changeFrequency: "yearly" as const,
      priority: 0.3,
    })),
  ];
}
