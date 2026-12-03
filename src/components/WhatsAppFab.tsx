"use client";

import { usePathname } from "next/navigation";
import { useT } from "@/components/LangProvider";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { whatsappLink } from "@/lib/whatsapp";

/** Floating MZG Connect WhatsApp button. Only on the home, categories, about and contact pages; shop pages carry the shop's own buttons instead. */
export default function WhatsAppFab({ siteNumber }: { siteNumber: string | null }) {
  const { lang } = useT();
  const path = usePathname() ?? "/";
  const show = path === "/" || path === "/about" || path === "/contact" || path === "/categories" || path.startsWith("/categories/");
  const ur = lang === "ur";
  const href = show ? whatsappLink(siteNumber, ur ? "السلام علیکم! مجھے MZG Connect کے بارے میں معلومات چاہییں۔" : "Assalam-o-Alaikum! I have a question about MZG Connect.") : null;
  if (!href) return null;
  return (
    <a className="mz-wa-fab" href={href} target="_blank" rel="noopener noreferrer" aria-label={ur ? "MZG Connect سے واٹس ایپ پر رابطہ کریں" : "Chat with MZG Connect on WhatsApp"} data-track="whatsapp">
      <WhatsAppIcon size={30} />
      <span className="mz-wa-txt">{ur ? "واٹس ایپ" : "WhatsApp"}</span>
    </a>
  );
}
