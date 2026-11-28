export type CategoryId =
  | "restaurants-cafes"
  | "fashion-clothing"
  | "electronics"
  | "beauty-personal-care"
  | "healthcare"
  | "education"
  | "home-lifestyle"
  | "professional-services";

export interface Category {
  id: CategoryId;
  label: string;
  /** Marker / accent colour for this category. */
  color: string;
  blurb: string;
}

export interface SocialLinks {
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  youtube?: string;
  x?: string;
}

export interface OpeningHour {
  day: string;
  hours: string;
}

export interface Business {
  id: string;
  name: string;
  slug: string;
  category: CategoryId;
  /** One or two sentences for cards and previews. */
  shortIntro: string;
  /** Full "About" text for the profile page. */
  description: string;
  logo?: string | null;
  cover?: string | null;
  gallery: string[];
  /** True when the gallery holds free stock photos rather than photos of this shop. Shown as "Illustrative photos". */
  galleryIsStock?: boolean;
  /** Set only after the shop has really been checked (phone call or visit). Nothing is shown as verified otherwise. */
  verified?: boolean;
  address?: string | null;
  /** Google Maps share link supplied by the owner. Used for "Open in Google Maps" until coordinates are verified. */
  mapUrl?: string | null;
  /** Only set when verified. Never guess coordinates. */
  lat?: number | null;
  lng?: number | null;
  phone?: string | null;
  /** International format, digits only, e.g. 923001234567. */
  whatsapp?: string | null;
  email?: string | null;
  website?: string | null;
  social: SocialLinks;
  openingHours: OpeningHour[];
  services: string[];
  /** True while the record still holds sample text instead of real details. */
  isPlaceholder?: boolean;
}

export interface BusinessFilter {
  q?: string;
  category?: string;
}
