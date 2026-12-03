import { unstable_cache } from "next/cache";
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

/** Reads every business from MongoDB. Throws on failure so a failed read is never cached. */
async function readAllFromDb(): Promise<Business[]> {
  await connectDB();
  const docs = await BusinessModel.find({}).sort({ name: 1 }).lean();
  return docs.map(fromDoc);
}

// One cached read shared by every page and request for 60 s: the layout and each page used to query Atlas separately on every visit.
const cachedAll = unstable_cache(readAllFromDb, ["businesses-all"], { revalidate: 60, tags: ["businesses"] });

async function allFromSource(): Promise<Business[]> {
  if (!hasDatabase()) return SEED_BUSINESSES;
  try {
    // Until the database is re-seeded, a shop whose stored services are only a part of the seed list shows the fuller seed list.
    // Services that differ from the seed (edited in the database) are left alone.
    const seed = new Map(SEED_BUSINESSES.map((s) => [s.slug, s]));
    return (await cachedAll()).map((b0) => {
      const sb = seed.get(b0.slug);
      // A shop saved without a WhatsApp number takes the number from the owner's list.
      const b = sb?.whatsapp && !b0.whatsapp ? { ...b0, whatsapp: sb.whatsapp } : b0;
      const full = sb?.services;
      return full && full.length > b.services.length && b.services.every((x) => full.includes(x)) ? { ...b, services: full } : b;
    });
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
