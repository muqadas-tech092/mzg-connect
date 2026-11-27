import type { Business } from "@/lib/types";

export function hasCoords(b: Business): b is Business & { lat: number; lng: number } {
  return typeof b.lat === "number" && typeof b.lng === "number" && Number.isFinite(b.lat) && Number.isFinite(b.lng);
}

export function directionsUrl(b: Business): string | null {
  if (hasCoords(b)) return `https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`;
  if (b.mapUrl) return b.mapUrl;
  if (b.address) return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(b.address)}`;
  return null;
}

export function whatsappUrl(number?: string | null, text?: string): string | null {
  const digits = number?.replace(/\D/g, "");
  if (!digits) return null;
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

export function telUrl(phone?: string | null): string | null {
  const p = phone?.replace(/[^\d+]/g, "");
  return p ? `tel:${p}` : null;
}
