import type { MetadataRoute } from "next";
import { listBusinesses, usedCategories } from "@/lib/repository";
import { AREAS, inArea } from "@/lib/areas";
import { absUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const businesses = await listBusinesses();
  const cats = usedCategories(businesses);
  return [
    { url: absUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absUrl("/businesses"), changeFrequency: "weekly", priority: 0.9 },
    { url: absUrl("/categories"), changeFrequency: "weekly", priority: 0.8 },
    ...cats.map((c) => ({ url: absUrl(`/categories/${c.id}`), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...AREAS.filter((a) => businesses.some((b) => inArea(b, a.id))).map((a) => ({ url: absUrl(`/areas/${a.id}`), changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: absUrl("/list-your-business"), changeFrequency: "monthly", priority: 0.6 },
    { url: absUrl("/about"), changeFrequency: "yearly", priority: 0.4 },
    { url: absUrl("/contact"), changeFrequency: "yearly", priority: 0.4 },
    { url: absUrl("/privacy"), changeFrequency: "yearly", priority: 0.3 },
    ...businesses.map((b) => ({ url: absUrl(`/businesses/${b.slug}`), changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
