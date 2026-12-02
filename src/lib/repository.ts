import { CATEGORIES, SEED_BUSINESSES } from "@/data/businesses";
import { connectDB, hasDatabase } from "@/lib/db";
import { filterBusinesses } from "@/lib/repository-client";
import { BusinessModel } from "@/lib/models/Business";
import type { Business, BusinessFilter, Category } from "@/lib/types";

type Doc = Record<string, any>;

function fromDoc(d: Doc): Business {
  return {
    id: d.businessId,
    name: d.name,
    slug: d.slug,
    category: d.category,
    shortIntro: d.shortIntro,
    description: d.description,
    logo: d.logo ?? null,
    cover: d.cover ?? null,
    gallery: d.gallery ?? [],
    galleryIsStock: Boolean(d.galleryIsStock),
    verified: d.verified === true,
    address: d.address ?? null,
    mapUrl: d.mapUrl ?? null,
    lat: d.lat ?? null,
    lng: d.lng ?? null,
    phone: d.phone ?? null,
    whatsapp: d.whatsapp ?? null,
    email: d.email ?? null,
    website: d.website ?? null,
    social: d.social ?? {},
    openingHours: (d.openingHours ?? []).map((h: Doc) => ({ day: h.day, hours: h.hours })),
    services: d.services ?? [],
    serviceItems: (d.serviceItems ?? []).map((x: any) => ({ name: x.name, description: x.description || undefined, price: x.price || undefined, image: x.image || undefined })),
    promos: (d.promos ?? []).map((x: any) => ({ src: x.src, kind: x.kind === "post" ? "post" : "flyer", title: x.title || undefined })),
    isPlaceholder: Boolean(d.isPlaceholder),
  };
}

async function allFromSource(): Promise<Business[]> {
  if (!hasDatabase()) return SEED_BUSINESSES;
  try {
    await connectDB();
    const docs = await BusinessModel.find({}).sort({ name: 1 }).lean();
    return docs.map(fromDoc);
  } catch (err) {
    console.error("[repository] MongoDB unavailable, serving seed data instead:", err);
    return SEED_BUSINESSES;
  }
}

export async function listBusinesses(filter: BusinessFilter = {}) {
  return filterBusinesses(await allFromSource(), filter);
}

export async function getBusinessBySlug(slug: string) {
  return (await allFromSource()).find((b) => b.slug === slug) ?? null;
}

/** Categories that at least one business belongs to. */
export function usedCategories(businesses: Business[]): Category[] {
  const used = new Set(businesses.map((b) => b.category));
  return CATEGORIES.filter((c) => used.has(c.id));
}
