"use client";

import { usePathname } from "next/navigation";
import { useT } from "@/components/LangProvider";
import { whatsappLink } from "@/lib/whatsapp";

export interface FabShop { slug: string; name: string; whatsapp: string | null }

/** Floating WhatsApp button, bottom-left. On a shop page it opens that shop's own chat (or MZG Connect, asking about the shop, when the shop has no number yet). */
export default function WhatsAppFab({ siteNumber, shops }: { siteNumber: string | null; shops: FabShop[] }) {
  const { lang } = useT();
  const path = usePathname() ?? "/";
  const slug = path.startsWith("/businesses/") ? decodeURIComponent(path.split("/")[2] ?? "") : "";
  const shop = shops.find((s) => s.slug === slug);
  const ur = lang === "ur";

  let href: string | null = null;
  let label = ur ? "واٹس ایپ پر رابطہ کریں" : "Chat on WhatsApp";
  if (shop?.whatsapp) {
    href = whatsappLink(shop.whatsapp, ur ? `السلام علیکم! میں نے ${shop.name} کو MZG Connect پر دیکھا۔` : `Assalam-o-Alaikum! I found ${shop.name} on MZG Connect.`);
    label = ur ? `${shop.name} سے واٹس ایپ پر بات کریں` : `WhatsApp ${shop.name}`;
  } else if (siteNumber) {
    href = whatsappLink(siteNumber, shop ? (ur ? `السلام علیکم! میں ${shop.name} سے رابطہ کرنا چاہتا ہوں۔` : `Assalam-o-Alaikum! I would like to contact ${shop.name} (listed on MZG Connect).`) : (ur ? "السلام علیکم! مجھے MZG Connect کے بارے میں معلومات چاہییں۔" : "Assalam-o-Alaikum! I have a question about MZG Connect."));
    if (shop) label = ur ? "MZG Connect سے واٹس ایپ پر پوچھیں" : "Ask MZG Connect on WhatsApp";
  }
  if (!href) return null;

  return (
    <a className="mz-wa-fab" href={href} target="_blank" rel="noopener noreferrer" aria-label={label} data-track="whatsapp">
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">
        <path fill="currentColor" d="M16.04 3C9.4 3 4 8.38 4 15c0 2.2.6 4.3 1.74 6.16L4 29l8.1-1.7A12.1 12.1 0 0 0 16.04 27C22.68 27 28 21.62 28 15S22.68 3 16.04 3Zm0 21.9c-1.8 0-3.5-.5-5-1.4l-.36-.2-4.2.9.9-4.1-.24-.4A9.8 9.8 0 0 1 6.2 15c0-5.4 4.4-9.8 9.84-9.8s9.8 4.4 9.8 9.8-4.4 9.9-9.8 9.9Zm5.4-7.3c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07a8 8 0 0 1-2.36-1.45 8.8 8.8 0 0 1-1.63-2.03c-.17-.3 0-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.1 4.5.71.3 1.27.5 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z" />
      </svg>
      <span className="mz-wa-txt">{ur ? "واٹس ایپ" : "WhatsApp"}</span>
    </a>
  );
}
