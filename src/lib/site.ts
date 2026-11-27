import type { Business } from "@/lib/types";

export const SITE_NAME = "MZG CONNECT";
export const SITE_TAGLINE = "Your City. Your Businesses. One Connection.";

/** Public site origin, no trailing slash. Set NEXT_PUBLIC_SITE_URL in production. */
export function siteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  return raw.replace(/\/+$/, "");
}

export function absUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Serialise JSON-LD safely for a <script> tag. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function websiteSchema() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: siteUrl(),
      description: "Local business directory for Muzaffargarh, Punjab, Pakistan.",
      potentialAction: {
        "@type": "SearchAction",
        target: `${siteUrl()}/businesses?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NAME,
      url: siteUrl(),
      logo: absUrl("/icon.svg"),
    },
  ];
}

/** LocalBusiness schema built only from fields that actually exist; nothing is invented. */
export function businessSchema(b: Business) {
  const sameAs = Object.values(b.social).filter(Boolean);
  const hasGeo = typeof b.lat === "number" && typeof b.lng === "number";
  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": absUrl(`/businesses/${b.slug}#business`),
    name: b.name,
    url: absUrl(`/businesses/${b.slug}`),
    description: b.shortIntro,
    areaServed: "Muzaffargarh",
    address: {
      "@type": "PostalAddress",
      ...(b.address ? { streetAddress: b.address } : {}),
      addressLocality: "Muzaffargarh",
      addressRegion: "Punjab",
      addressCountry: "PK",
    },
  };
  if (b.logo) schema.logo = absUrl(b.logo);
  if (b.cover || b.logo) schema.image = [b.cover, ...b.gallery, b.logo].filter(Boolean).map((u) => absUrl(u as string));
  if (b.phone) schema.telephone = b.phone;
  if (b.email) schema.email = b.email;
  if (b.mapUrl) schema.hasMap = b.mapUrl;
  if (hasGeo) schema.geo = { "@type": "GeoCoordinates", latitude: b.lat, longitude: b.lng };
  if (sameAs.length) schema.sameAs = sameAs;
  return schema;
}
