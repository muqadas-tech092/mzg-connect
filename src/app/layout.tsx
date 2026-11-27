import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter_Tight, Geist_Mono, Dela_Gothic_One, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import "./mz.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import RevealObserver from "@/components/RevealObserver";
import { LangProvider } from "@/components/LangProvider";
import { getT } from "@/lib/i18n-server";
import { SITE_NAME, siteUrl } from "@/lib/site";
import { listBusinesses, usedCategories } from "@/lib/repository";

const instrument = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-instrument", display: "swap" });
const inter = Inter_Tight({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const geist = Geist_Mono({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const dela = Dela_Gothic_One({ weight: "400", subsets: ["latin"], variable: "--font-dela", display: "swap" });
const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic", "latin"], variable: "--font-urdu", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "MZG CONNECT — Muzaffargarh's Local Business Directory", template: "%s | MZG CONNECT" },
  description:
    "Discover local businesses in Muzaffargarh, Punjab. Browse profiles, find locations on the map and connect via WhatsApp, phone and social media.",
  openGraph: { title: SITE_NAME, description: "Your City. Your Businesses. One Connection.", type: "website", siteName: SITE_NAME, locale: "en_PK" },
  twitter: { card: "summary_large_image", title: SITE_NAME, description: "Your City. Your Businesses. One Connection." },
};

export const viewport: Viewport = { themeColor: "#14110F", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { lang, t, dir } = await getT();
  const businesses = await listBusinesses();
  const catCount = usedCategories(businesses).length;
  return (
    <html lang={lang} dir={dir} className={`${instrument.variable} ${inter.variable} ${geist.variable} ${dela.variable} ${urdu.variable}`}>
      <body>
        <LangProvider lang={lang}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-white focus:px-4 focus:py-2">
          {lang === "ur" ? "مواد پر جائیں" : "Skip to content"}
        </a>
        <SiteHeader count={businesses.length} catCount={catCount} />
        <main id="main">{children}</main>
        <SiteFooter count={businesses.length} />
        <RevealObserver />
        </LangProvider>
      </body>
    </html>
  );
}
