import type { Metadata, Viewport } from "next";
import { Newsreader, Source_Sans_3, Dela_Gothic_One, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import "./mz.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import RevealObserver from "@/components/RevealObserver";
import Preloader from "@/components/Preloader";
import Effects from "@/components/Effects";
import ScrollFx from "@/components/ScrollFx";
import Assistant from "@/components/Assistant";
import WhatsAppFab from "@/components/WhatsAppFab";
import { LangProvider } from "@/components/LangProvider";
import { getT } from "@/lib/i18n-server";
import { SITE_NAME, siteUrl } from "@/lib/site";
import { listBusinesses, usedCategories } from "@/lib/repository";

const instrument = Newsreader({ style: ["normal", "italic"], subsets: ["latin"], axes: ["opsz"], variable: "--font-instrument", display: "swap" });
const inter = Source_Sans_3({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const dela = Dela_Gothic_One({ weight: "400", subsets: ["latin"], variable: "--font-dela", display: "swap" });
const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic", "latin"], variable: "--font-urdu", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "MZG CONNECT — Muzaffargarh's Local Business Directory", template: "%s | MZG CONNECT" },
  description:
    "Discover local businesses in Muzaffargarh, Punjab. Browse profiles, find locations on the map and connect via WhatsApp, phone and social media.",
  openGraph: { title: SITE_NAME, description: "Your City. Your Businesses. One Connection.", type: "website", siteName: SITE_NAME, locale: "en_PK" },
  twitter: { card: "summary_large_image", title: SITE_NAME, description: "Your City. Your Businesses. One Connection." },
};

export const viewport: Viewport = { themeColor: "#14110F", width: "device-width", initialScale: 1, interactiveWidget: "resizes-content" };

// Marks <html> for the once-per-session opening (home page, first visit, motion allowed).
const PRE_SCRIPT = `try{if(location.pathname==="/"&&!sessionStorage.getItem("mzg_pre")&&matchMedia("(min-width: 900px)").matches&&!matchMedia("(prefers-reduced-motion: reduce)").matches){var h=document.documentElement;h.classList.add("mz-opening");sessionStorage.setItem("mzg_pre","1");setTimeout(function(){h.classList.remove("mz-opening")},6000)}}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang, t, dir } = await getT();
  const businesses = await listBusinesses();
  const catCount = usedCategories(businesses).length;
  return (
    <html lang={lang} dir={dir} suppressHydrationWarning className={`${instrument.variable} ${inter.variable} ${dela.variable} ${urdu.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: PRE_SCRIPT }} />
        <LangProvider lang={lang}>
        <Preloader count={businesses.length} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-white focus:px-4 focus:py-2">
          {lang === "ur" ? "مواد پر جائیں" : "Skip to content"}
        </a>
        <SiteHeader count={businesses.length} catCount={catCount} />
        <main id="main">{children}</main>
        <SiteFooter count={businesses.length} />
        <RevealObserver />
        <Effects />
        <ScrollFx />
        <Assistant shops={businesses.map((b) => ({ slug: b.slug, name: b.name }))} />
        <WhatsAppFab siteNumber={process.env.NEXT_PUBLIC_CONTACT_WHATSAPP?.replace(/\D/g, "") || null} shops={businesses.map((b) => ({ slug: b.slug, name: b.name, whatsapp: b.whatsapp ?? null }))} />
        </LangProvider>
      </body>
    </html>
  );
}
