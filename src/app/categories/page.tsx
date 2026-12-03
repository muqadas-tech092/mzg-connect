import type { Metadata } from "next";
import Link from "next/link";
import SplitText from "@/components/SplitText";
import { CATEGORIES } from "@/data/businesses";
import { getT } from "@/lib/i18n-server";
import { localizeCategory } from "@/lib/i18n";
import { listBusinesses } from "@/lib/repository";

export const metadata: Metadata = {
  title: "Business Categories in Muzaffargarh",
  description: "Browse Muzaffargarh businesses by category: restaurants, clothing, beauty, education, home and professional services.",
  alternates: { canonical: "/categories" },
};
export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const { lang, t } = await getT();
  const businesses = await listBusinesses();
  const counts: Record<string, number> = {};
  for (const b of businesses) counts[b.category] = (counts[b.category] ?? 0) + 1;
  const used = CATEGORIES.filter((c) => counts[c.id]);

  return (
    <>
      <section className="mz-page-hero mz-on-ink mz-cream" style={{ background: "var(--ink)" }}>
        <p className="mz-mono mz-dim">{t("mz.cats.eyebrow")}</p>
        <SplitText as="h1" text={t("mz.cats.h1")} />
      </section>
      <section className="mz-wrap" style={{ padding: "30px var(--pad) 90px" }}>
        <div className="mz-rows" style={{ margin: 0 }}>
          {used.map((c, i) => {
            const lc = localizeCategory(c, lang);
            const n = counts[c.id];
            return (
              <Link key={c.id} className="mz-row mz-rv" href={`/categories/${c.id}`}>
                <span className="mz-mono">{String(i + 1).padStart(2, "0")}</span>
                <span className="mz-big">{lc.label}</span>
                <span className="mz-mono mz-dim mz-hide-m">{lc.blurb}</span>
                <span className="mz-mono">{t(n === 1 ? "mz.n.shop" : "mz.n.shops", { n })} <span className="mz-arr">→</span></span>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
