"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { localizeCategory } from "@/lib/i18n";
import { useT } from "../LangProvider";
import SplitText from "../SplitText";
import type { Category } from "@/lib/types";

export interface HeroLogo { slug: string; name: string; logo: string }

export default function HomeHero({ count, categories, counts, label, logos }: { count: number; categories: Category[]; counts: Record<string, number>; label: string; logos: HeroLogo[] }) {
  const { lang, t } = useT();
  const bg = useRef<HTMLDivElement>(null);

  // gentle parallax; skipped for reduced motion
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = bg.current;
    if (!el) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `translate3d(0, ${Math.min(window.scrollY, 900) * 0.18}px, 0) scale(1.06)`;
      });
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <section className="mz-hero" id="top" data-badge={count} data-label={label}>
      <div className="mz-bg">
        <div ref={bg} style={{ position: "absolute", inset: 0, willChange: "transform" }}>
          <Image src="/images/bazaar/hero-lane-mid.jpg" alt="" fill priority quality={85} sizes="100vw" style={{ objectFit: "cover", objectPosition: "center 50%" }} />
        </div>
      </div>
      <figure className="mz-hero-frame" aria-hidden="true">
        <Image src="/images/bazaar/awning-street.jpg" alt="" fill loading="lazy" sizes="(min-width:900px) 28vw, 0px" style={{ objectFit: "cover", objectPosition: "center 64%" }} />
      </figure>
      <div>
        <p className="mz-mono" style={{ opacity: 0.85 }}>{t("mz.hero.kicker")}</p>
        <SplitText as="h1" className="mz-h1" text={t("mz.hero.t1")} em={t("mz.hero.t2")} emClassName="mz-em" />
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
    </section>
  );
}
