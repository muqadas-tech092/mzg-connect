import type { Key } from "@/lib/i18n";
import type { Business } from "@/lib/types";

/** Bazaars / areas of Muzaffargarh. `match` is compared with the shop's stated address; nothing is guessed. */
export const AREAS: { id: string; key: Key; noteKey?: Key; match: string }[] = [
  { id: "main-bazar", key: "mz.area.main", noteKey: "mz.area.noteMain", match: "main bazar" },
  { id: "andron-bazar", key: "mz.area.andron", noteKey: "mz.area.noteAndron", match: "andron" },
  { id: "dubai-plaza", key: "mz.area.dubai", match: "dubai plaza" },
];

export function inArea(b: Business, areaId: string): boolean {
  const a = AREAS.find((x) => x.id === areaId);
  if (!a) return true;
  return (b.address ?? "").toLowerCase().includes(a.match);
}

/** Muzaffargarh Main Bazar, taken from Google Maps. */
export const CITY_CENTER = { lat: 30.0693795, lng: 71.1941885 };

/** Free illustrative photographs used until a shop has its own photo. */
export const PLACEHOLDERS = [
  "night-shop", "umbrella-stall", "awning-street", "jewellers-signs", "waistcoats", "signs-lane", "chillies", "mangoes", "fruit-stall",
].map((n) => `/images/bazaar/${n}.jpg`);

export const placeholderFor = (i: number) => PLACEHOLDERS[((i % PLACEHOLDERS.length) + PLACEHOLDERS.length) % PLACEHOLDERS.length];
