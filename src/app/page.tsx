import type { Metadata } from "next";
import ChapterBadge from "@/components/home/ChapterBadge";
import HomeHero from "@/components/home/HomeHero";
import Discover from "@/components/home/Discover";
import CategoriesIndex from "@/components/home/CategoriesIndex";
import LogoWall from "@/components/home/LogoWall";
import DayInCity from "@/components/home/DayInCity";
import MapSection from "@/components/home/MapSection";
import ListSection from "@/components/home/ListSection";
import SplitText from "@/components/SplitText";
import { jsonLd, websiteSchema } from "@/lib/site";
import { getT } from "@/lib/i18n-server";
import { listBusinesses, usedCategories } from "@/lib/repository";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const { t } = await getT();
  const businesses = await listBusinesses();
  const categories = usedCategories(businesses);
  const counts: Record<string, number> = {};
  for (const b of businesses) counts[b.category] = (counts[b.category] ?? 0) + 1;
  const listedLabel = t("mz.menu.listed", { n: "" }).trim();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(websiteSchema()) }} />
      <ChapterBadge initial={businesses.length} label={listedLabel} />
      <HomeHero count={businesses.length} categories={categories} label={listedLabel} logos={businesses.filter((b) => b.logo).map((b) => ({ slug: b.slug, name: b.name, logo: b.logo as string }))} />
      <Discover businesses={businesses} />

      <section className="mz-on-ink" id="categories" data-badge={categories.length} data-label={t("nav.categories")}>
        <div className="mz-chap">
          <span>{t("mz.cat.chap")}</span>
          <span>{t("mz.cat.hint")}</span>
        </div>
        <div className="mz-wrap">
          <SplitText as="h2" text={t("mz.cat.h1")} em={t("mz.cat.h2")} className="mz-catH" />
        </div>
        <CategoriesIndex categories={categories} counts={counts} />
      </section>

      <LogoWall businesses={businesses} />
      <DayInCity />
      <MapSection businesses={businesses} />
      <ListSection />
    </>
  );
}
