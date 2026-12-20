import type { MetadataRoute } from "next";
import { getPublicCatalog } from "@/lib/data/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const catalog = await getPublicCatalog();

  const staticPaths = [
    "",
    "/about",
    "/products",
    "/services",
    "/calculator",
    "/projects",
    "/technology",
    "/policies",
    "/learn",
    "/updates",
    "/contact",
    "/privacy",
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: `${baseUrl}${p}`,
    changeFrequency: "weekly",
    priority: p === "" ? 1 : 0.7,
  }));

  for (const area of catalog.serviceAreas) {
    entries.push({ url: `${baseUrl}/areas/${area.slug}`, changeFrequency: "monthly", priority: 0.7 });
  }
  for (const prod of catalog.products) {
    entries.push({ url: `${baseUrl}/products/${prod.slug}`, changeFrequency: "monthly", priority: 0.65 });
  }
  for (const srv of catalog.services) {
    entries.push({ url: `${baseUrl}/services/${srv.slug}`, changeFrequency: "monthly", priority: 0.7 });
  }
  for (const proj of catalog.projects) {
    entries.push({ url: `${baseUrl}/projects/${proj.slug}`, changeFrequency: "monthly", priority: 0.6 });
  }

  return entries;
}
