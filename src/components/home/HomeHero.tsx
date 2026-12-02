"use client";

import Image from "next/image";
import Link from "next/link";
import { localizeCategory } from "@/lib/i18n";
import { useT } from "../LangProvider";
import SplitText from "../SplitText";
import type { Category } from "@/lib/types";

export interface HeroShot { slug: string; name: string; cover: string; cat: string }
export interface HeroLogo { slug: string; name: string; logo: string }

export default function HomeHero({ shots, count, categories, counts, label, logos }: { shots: HeroShot[]; count: number; categories: Category[]; counts: Record<string, number>; label: string; logos: HeroLogo[] }) {
  const { lang, t } = useT();

  return (
    <section className="mz-hero" id="top" data-badge={count} data-label={label}>
      <div className="mz-bg" aria-hidden="true" />
      <div className="mz-hero-bottom">
        <div className="mz-ribbon mz-ribbon-hero" dir="ltr">
          <div className="mz-ribbon-track">
            {[0, 1].flatMap((c) =>
              logos.map((l) => (
                <span key={c + l.slug} className="mz-serif" aria-hidden={c > 0 || undefined}>
                  <Link href={`/businesses/${l.slug}`} tabIndex={c > 0 ? -1 : undefined}>{l.name}</Link>
                  <b>✦</b>
                </span>
              )),
            )}
          </div>
        </div>
      </div>
      <ul className="mz-hero-mosaic" aria-label={t("hero.listed")}>
        {shots.map((x, i) => {
          const cat = categories.find((c) => c.id === x.cat);
          return (
            <li key={x.slug} className={`m${i + 1}`}>
              <Link href={`/businesses/${x.slug}`}>
                <span className="mz-hm-ph"><Image src={x.cover} alt="" fill sizes="(min-width:1100px) 20vw, 0px" loading="lazy" style={{ objectFit: "cover" }} /></span>
                <span className="mz-hm-cap"><b>{x.name}</b>{cat && <i>{localizeCategory(cat, lang).label}</i>}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div>
        <p className="mz-mono" style={{ opacity: 0.85 }}>{t("mz.hero.kicker")}</p>
        <SplitText as="h1" className="mz-h1" text={t("mz.hero.t1")} em={t("mz.hero.t2")} emClassName="mz-em" />
        <p className="mz-hsub">{t("hero.about")}</p>
        <form className="mz-hsearch" action="/businesses" method="get" role="search">
          <input type="search" name="q" maxLength={100} placeholder={t("hero.ph")} aria-label={t("search.label")} autoComplete="off" />
          <button type="submit">{t("hero.search")}</button>
        </form>
        <p className="mz-hcount">{t("hero.count", { n: String(count) })}</p>
        <p className="mz-hbrowse">{t("hero.browse")}</p>
        <div className="mz-chips">
          {categories.map((c) => (
            <Link key={c.id} className="mz-chip" href={`/categories/${c.id}`}>{localizeCategory(c, lang).label}<b>{counts[c.id] ?? 0}</b></Link>
          ))}
          <Link className="mz-chip mz-chip-all" href="/businesses">{t("hero.all")} →</Link>
        </div>
      </div>
    </section>
  );
}
