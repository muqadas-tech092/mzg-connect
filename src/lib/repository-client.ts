import { CATEGORIES } from "@/data/businesses";
import type { Business, BusinessFilter } from "@/lib/types";

/** Pure filter, safe for both server and client bundles (no database imports). */
export function filterBusinesses(list: Business[], { q, category }: BusinessFilter = {}) {
  const needle = q?.trim().toLowerCase();
  return list.filter((b) => {
    if (category && category !== "all" && b.category !== category) return false;
    if (!needle) return true;
    const cat = CATEGORIES.find((c) => c.id === b.category)?.label ?? "";
    return [b.name, cat, b.shortIntro, ...b.services].some((s) => s.toLowerCase().includes(needle));
  });
}
