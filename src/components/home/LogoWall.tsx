import SplitText from "../SplitText";
import LogoDeck, { type DeckItem } from "./LogoDeck";
import { CATEGORIES } from "@/data/businesses";
import { getT } from "@/lib/i18n-server";
import { localizeCategory } from "@/lib/i18n";
import type { Business } from "@/lib/types";

/** Every business with its own logo: a filterable, searchable index where each card opens that shop's profile. */
export default async function LogoWall({ businesses }: { businesses: Business[] }) {
  const { lang, t } = await getT();
  const list = businesses.filter((b) => b.logo);
  if (list.length === 0) return null;
  const items: DeckItem[] = list.map((b) => {
    const raw = CATEGORIES.find((c) => c.id === b.category);
    return { slug: b.slug, name: b.name, logo: b.logo!, catId: b.category, catLabel: raw ? localizeCategory(raw, lang).label : b.category, address: b.address ?? null };
  });
  return (
    <section className="mz-wrap" style={{ padding: "0 var(--pad) 110px" }}>
      <div className="mz-chap" style={{ margin: "0 calc(var(--pad) * -1)" }}>
        <span>{t("mz.wall.chap")}</span>
        <span>{t("mz.n.shops", { n: list.length })}</span>
      </div>
      <SplitText as="h2" text={t("mz.wall.h1")} em={t("mz.wall.h2")} className="mz-catH mz-wallH" />
      <LogoDeck
        items={items}
        text={{ all: t("mz.wall.all"), search: t("mz.wall.search"), none: t("mz.wall.none"), view: t("mz.wall.view"), count: t("mz.n.shops", { n: "{n}" }), filterLabel: t("mz.wall.filter") }}
      />
    </section>
  );
}
