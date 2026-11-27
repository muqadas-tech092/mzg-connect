import { CATEGORIES } from "@/data/businesses";

export interface ListingInput {
  businessName: string;
  ownerName: string;
  category: string;
  whatsapp: string;
  phone: string;
  address: string;
  mapUrl: string;
  description: string;
  services: string;
  facebook: string;
  instagram: string;
  consent: boolean;
}

export type ListingErrorCode = "required" | "whatsapp" | "phone" | "url" | "consent" | "category" | "tooLong";

export type ListingResult =
  | { ok: true; data: Omit<ListingInput, "services" | "consent"> & { services: string[]; consent: true } }
  | { ok: false; error: ListingErrorCode; field: keyof ListingInput };

const MAX = { businessName: 120, ownerName: 120, address: 300, mapUrl: 500, description: 2000, services: 600, facebook: 300, instagram: 300, phone: 30, whatsapp: 30 } as const;

/** Pakistani mobile numbers: 03XXXXXXXXX, 3XXXXXXXXX, +923XXXXXXXXX, 00923XXXXXXXXX -> 923XXXXXXXXX. */
export function normalizePkMobile(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("0092")) d = d.slice(2);
  else if (d.startsWith("03")) d = "92" + d.slice(1);
  else if (d.startsWith("3") && d.length === 10) d = "92" + d;
  return /^923\d{9}$/.test(d) ? d : null;
}

function cleanUrl(raw: string): string | null {
  if (!raw) return "";
  try {
    const u = new URL(raw);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export function validateListing(raw: Partial<Record<keyof ListingInput, unknown>>): ListingResult {
  const s = (k: keyof ListingInput) => (typeof raw[k] === "string" ? (raw[k] as string).trim() : "");
  const v = Object.fromEntries((Object.keys(MAX) as (keyof typeof MAX)[]).map((k) => [k, s(k)])) as Record<keyof typeof MAX, string>;

  for (const k of Object.keys(MAX) as (keyof typeof MAX)[]) {
    if (v[k].length > MAX[k]) return { ok: false, error: "tooLong", field: k };
  }
  for (const k of ["businessName", "ownerName", "address", "description"] as const) {
    if (!v[k]) return { ok: false, error: "required", field: k };
  }
  if (!CATEGORIES.some((c) => c.id === s("category"))) return { ok: false, error: "category", field: "category" };

  const whatsapp = normalizePkMobile(v.whatsapp);
  if (!whatsapp) return { ok: false, error: "whatsapp", field: "whatsapp" };

  let phone = "";
  if (v.phone) {
    phone = v.phone.replace(/[^\d+]/g, "");
    if (!/^\+?\d{7,15}$/.test(phone)) return { ok: false, error: "phone", field: "phone" };
  }

  const urls: Record<"mapUrl" | "facebook" | "instagram", string> = { mapUrl: "", facebook: "", instagram: "" };
  for (const k of ["mapUrl", "facebook", "instagram"] as const) {
    const c = cleanUrl(v[k]);
    if (c === null) return { ok: false, error: "url", field: k };
    urls[k] = c;
  }

  if (raw.consent !== true) return { ok: false, error: "consent", field: "consent" };

  const services = v.services.split(/[,،\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 30);

  return {
    ok: true,
    data: {
      businessName: v.businessName,
      ownerName: v.ownerName,
      category: s("category"),
      whatsapp,
      phone,
      address: v.address,
      description: v.description,
      services,
      ...urls,
      consent: true,
    },
  };
}
