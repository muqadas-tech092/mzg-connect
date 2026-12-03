"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { localizeCategory } from "@/lib/i18n";
import { useT } from "../LangProvider";
import SplitText from "../SplitText";
import type { Category } from "@/lib/types";

export interface HeroShot { slug: string; name: string; cover: string; cat: string }
export interface HeroLogo { slug: string; name: string; logo: string }

export default function HomeHero({ shots, count, categories, counts, label, logos, areas }: { shots: HeroShot[]; count: number; categories: Category[]; counts: Record<string, number>; label: string; logos: HeroLogo[]; areas: number }) {
  const { lang, t } = useT();
  const [cur, setCur] = useState(0);
  const shown = shots[cur] ?? shots[0];
  const shownCat = shown ? categories.find((c) => c.id === shown.cat) : undefined;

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
      {shown && (
        <aside className="mz-showcase" aria-label={t("hero.listed")}>
          <Link className="mz-sc-big" href={`/businesses/${shown.slug}`} aria-label={shown.name}>
            {shots.map((x, i) => (
              <span key={x.slug} className={`mz-sc-slide${i === cur ? " on" : ""}`} aria-hidden="true">
                <Image src={x.cover} alt="" fill sizes="(min-width:1100px) 36vw, 100vw" loading={i === 0 ? "eager" : "lazy"} style={{ objectFit: "cover" }} />
              </span>
            ))}
          </Link>
          <div className="mz-sc-row">
            <div className="mz-sc-cap" key={shown.slug}>
              <Link href={`/businesses/${shown.slug}`}>
                <b>{shown.name}</b>
                {shownCat && <i>{localizeCategory(shownCat, lang).label}</i>}
              </Link>
            </div>
            <div className="mz-sc-th" role="group" aria-label={t("hero.listed")}>
              {shots.map((x, i) => (
                <button key={x.slug} type="button" className={i === cur ? "on" : ""} aria-pressed={i === cur} aria-label={x.name} onClick={() => setCur(i)}>
                  <Image src={x.cover} alt="" fill sizes="10vw" loading="lazy" style={{ objectFit: "cover" }} />
                </button>
              ))}
            </div>
          </div>
        </aside>
      )}
      <div>
        <p className="mz-mono" style={{ opacity: 0.85 }}>{t("mz.hero.kicker")}</p>
        <SplitText as="h1" className="mz-h1" text={t("mz.hero.t1")} em={t("mz.hero.t2")} emClassName="mz-em" />
        <p className="mz-hsub">{t("hero.about")}</p>
        <form className="mz-hsearch" action="/businesses" method="get" role="search">
          <input type="search" name="q" maxLength={100} placeholder={t("hero.ph")} aria-label={t("search.label")} autoComplete="off" />
          <button type="submit">{t("hero.search")}</button>
        </form>
        <p className="mz-hcount">{t("hero.stats", { n: String(count), c: String(categories.length), b: String(areas) })}</p>
      </div>
    </section>
  );
}
