"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CATEGORIES } from "@/data/businesses";
import { AREAS, inArea, placeholderFor } from "@/lib/areas";
import { localizeCategory } from "@/lib/i18n";
import { filterBusinesses } from "@/lib/repository-client";
import { useT } from "./LangProvider";
import SplitText from "./SplitText";
import type { Business, Category } from "@/lib/types";

interface Props {
  businesses: Business[];
  categories: Category[];
  initialCategory?: string;
  initialQuery?: string;
  initialArea?: string;
}

/** Search page: dark hero with the search box, sticky filters, then editorial result rows. */
export default function BusinessSearch({ businesses, categories, initialCategory = "all", initialQuery = "", initialArea = "" }: Props) {
  const { lang, t } = useT();
  const [q, setQ] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [area, setArea] = useState(initialArea);

  const results = useMemo(() => filterBusinesses(businesses, { q, category }).filter((b) => !area || inArea(b, area)), [businesses, q, category, area]);
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const b of businesses) c[b.category] = (c[b.category] ?? 0) + 1;
    return c;
  }, [businesses]);
  const filtered = q.trim() !== "" || category !== "all" || area !== "";

  return (
    <>
      <section className="mz-page-hero mz-on-ink" style={{ background: "var(--ink)" }}>
        <p className="mz-mono mz-dim" aria-live="polite">{t("mz.res.eyebrow", { n: results.length })}</p>
        <SplitText as="h1" text={t("mz.res.h1a")} em={t("mz.res.h1b")} />
        <form className="mz-search" role="search" onSubmit={(e) => e.preventDefault()} style={{ marginTop: 30, maxWidth: 900, borderColor: "rgba(239,232,218,.4)" }}>
          <label>
            <span>{t("mz.hero.what")}</span>
            <input id="biz-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("mz.res.ph")} autoComplete="off" />
          </label>
          <label>
            <span>{t("mz.hero.where")}</span>
            <select value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="">{t("mz.hero.anywhere")}</option>
              {AREAS.map((a) => <option key={a.id} value={a.id}>{t(a.key)}</option>)}
            </select>
          </label>
          <button type="button" onClick={() => { setQ(""); setCategory("all"); setArea(""); }}>{filtered ? t("search.clear") : t("mz.hero.find")}</button>
        </form>
      </section>

      <div className="mz-filters mz-mono" role="group" aria-label={t("search.filter")}>
        <span className="mz-dim">{t("mz.res.category")}</span>
        <button type="button" className={`mz-chip d ${category === "all" ? "sel" : ""}`} aria-pressed={category === "all"} onClick={() => setCategory("all")}>
          {t("mz.res.all", { n: businesses.length })}
        </button>
        {categories.map((c) => (
          <button key={c.id} type="button" className={`mz-chip d ${category === c.id ? "sel" : ""}`} aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>
            {localizeCategory(c, lang).label} {counts[c.id] ?? 0}
          </button>
        ))}
        <span className="mz-dim" style={{ marginInlineStart: "auto" }}>{t("mz.res.hours")} · {t("mz.res.verified", { n: 0 })}</span>
        <Link className="mz-chip d" href="/#map">{t("footer.map")} →</Link>
      </div>

      <div className="mz-res" aria-live="polite">
        {results.length === 0 ? (
          <div className="mz-empty" style={{ marginTop: 40 }}>
            <p className="mz-serif" style={{ fontSize: 44 }}>{t("mz.res.none")}</p>
            <p className="mz-mono mz-dim" style={{ marginTop: 10 }}>
              {t("mz.res.noneHint")} <Link href="/list-your-business" style={{ textDecoration: "underline" }}>{t("mz.res.add")}</Link>
            </p>
          </div>
        ) : (
          results.map((b, i) => <ResultRow key={b.id} b={b} i={i} />)
        )}
      </div>
    </>
  );
}

export function ResultRow({ b, i }: { b: Business; i: number }) {
  const { lang, t } = useT();
  const catRaw = CATEGORIES.find((c) => c.id === b.category);
  const cat = catRaw ? localizeCategory(catRaw, lang) : null;
  const thumb = b.cover || b.logo || placeholderFor(i);
  const isLogo = !b.cover && !!b.logo;
  return (
    <Link className="mz-it mz-rv" href={`/businesses/${b.slug}`}>
      <span className="mz-mono mz-dim">{String(i + 1).padStart(2, "0")}</span>
      <span className="mz-th" style={isLogo ? { background: "#fff" } : undefined}>
        <Image src={thumb} alt="" width={120} height={90} sizes="120px" style={{ objectFit: isLogo ? "contain" : "cover", padding: isLogo ? 6 : 0 }} />
      </span>
      <span>
        <span className="mz-mono mz-dim">{cat?.label}{b.address ? ` · ${b.address}` : ""}</span>
        <h3 className="mz-serif">{b.name}</h3>
        <span className="mz-dim">{b.shortIntro}</span>
      </span>
      <span className="mz-hide-m mz-mono">
        <span className="mz-status"><i />{t("mz.status.listed")}</span>
        <br />
        <span className="mz-dim">{b.services.length ? b.services.slice(0, 3).join(" · ") : t("mz.res.services")}</span>
      </span>
      <span className="mz-act mz-mono">{t("mz.open")}</span>
    </Link>
  );
}
