import type { Metadata } from "next";
import HomeHero from "@/components/home/HomeHero";
import CategoryTiles from "@/components/home/CategoryTiles";
import { AREAS } from "@/lib/areas";
import Discover from "@/components/home/Discover";
import LogoWall from "@/components/home/LogoWall";
import MapSection from "@/components/home/MapSection";
import ListSection from "@/components/home/ListSection";
import ListRibbon from "@/components/home/ListRibbon";
import { jsonLd, websiteSchema } from "@/lib/site";
import { getT } from "@/lib/i18n-server";
import { listBusinesses, usedCategories } from "@/lib/repository";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const { t } = await getT();
  const businesses = await listBusinesses();
  const categories = usedCategories(businesses);
  const listedLabel = t("mz.menu.listed", { n: "" }).trim();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(websiteSchema()) }} />
      <HomeHero shots={businesses.filter((b) => b.cover).slice(0, 4).map((b) => ({ slug: b.slug, name: b.name, cover: b.cover as string, cat: b.category }))} count={businesses.length} categories={categories} counts={Object.fromEntries(categories.map((c) => [c.id, businesses.filter((b) => b.category === c.id).length]))} label={listedLabel} logos={businesses.filter((b) => b.logo).map((b) => ({ slug: b.slug, name: b.name, logo: b.logo as string }))} areas={AREAS.length} />
      <CategoryTiles categories={categories} counts={Object.fromEntries(categories.map((c) => [c.id, businesses.filter((b) => b.category === c.id).length]))} />
      <LogoWall businesses={businesses} />

      <div className="mz-duo">
        <MapSection businesses={businesses} />
        <ListSection />
      </div>
      <Discover businesses={businesses} />
      <ListRibbon />
    </>
  );
}
