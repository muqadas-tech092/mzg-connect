"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { localizeCategory } from "@/lib/i18n";
import { useT } from "../LangProvider";
import SplitText from "../SplitText";
import type { Category } from "@/lib/types";

export interface HeroLogo { slug: string; name: string; logo: string }

export default function HomeHero({ count, categories, label, logos }: { count: number; categories: Category[]; label: string; logos: HeroLogo[] }) {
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
          <Image src="/images/bazaar/night-shop.jpg" alt="" fill priority sizes="100vw" style={{ objectFit: "cover", objectPosition: "center 55%" }} />
        </div>
      </div>
      <div>
        <p className="mz-mono" style={{ opacity: 0.85 }}>{t("mz.hero.kicker")}</p>
        <SplitText as="h1" className="mz-h1" text={t("mz.hero.t1")} em={t("mz.hero.t2")} emClassName="mz-em" />
        <div className="mz-chips">
          {categories.slice(0, 3).map((c) => (
            <Link key={c.id} className="mz-chip" href={`/categories/${c.id}`}>{localizeCategory(c, lang).label}</Link>
          ))}
          <Link className="mz-chip" href="/list-your-business">{t("mz.chip.list")}</Link>
        </div>
      </div>
      <div className="mz-hero-bottom">
        <div className="mz-hero-strip" dir="ltr">
          <ul className="mz-hero-strip-track">
            {[0, 1, 2].flatMap((c) =>
              logos.map((l) => (
                <li key={c + l.slug} aria-hidden={c > 0 || undefined}>
                  <Link href={`/businesses/${l.slug}`} aria-label={l.name} title={l.name} tabIndex={c > 0 ? -1 : undefined}>
                    <Image src={l.logo} alt="" width={72} height={72} style={{ objectFit: "contain", width: "auto", height: "auto", maxWidth: "100%", maxHeight: "100%" }} />
                  </Link>
                </li>
              )),
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
