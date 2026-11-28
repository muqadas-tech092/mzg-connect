"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { AREAS } from "@/lib/areas";
import { localizeCategory } from "@/lib/i18n";
import { useT } from "../LangProvider";
import SplitText from "../SplitText";
import type { Category } from "@/lib/types";

export default function HomeHero({ count, categories, label }: { count: number; categories: Category[]; label: string }) {
  const { lang, t } = useT();
  const router = useRouter();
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

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const p = new URLSearchParams();
    const q = String(f.get("q") ?? "").trim();
    const area = String(f.get("area") ?? "");
    if (q) p.set("q", q);
    if (area) p.set("area", area);
    router.push(`/businesses${p.toString() ? `?${p}` : ""}`);
  }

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
        <form className="mz-search" onSubmit={onSubmit} role="search" aria-label={t("search.label")}>
          <label>
            <span>{t("mz.hero.what")}</span>
            <input name="q" placeholder={t("mz.hero.ph")} autoComplete="off" />
          </label>
          <label>
            <span>{t("mz.hero.where")}</span>
            <select name="area" defaultValue="">
              <option value="">{t("mz.hero.anywhere")}</option>
              {AREAS.map((a) => <option key={a.id} value={a.id}>{t(a.key)}</option>)}
            </select>
          </label>
          <button type="submit">{t("mz.hero.find")}</button>
        </form>
        <div className="mz-chips">
          {categories.slice(0, 3).map((c) => (
            <Link key={c.id} className="mz-chip" href={`/categories/${c.id}`}>{localizeCategory(c, lang).label}</Link>
          ))}
          <Link className="mz-chip" href="/list-your-business">{t("mz.chip.list")}</Link>
        </div>
      </div>
      <div className="mz-hero-bottom">
        <div className="mz-mark" aria-hidden="true" dir="ltr">MZG</div>
        <div className="mz-stats mz-mono">
          <p className="mz-cnt" style={{ opacity: 0.85 }}>{t("mz.hero.count", { n: count })}<br />{t("mz.hero.tag")}<br />{t("mz.hero.scroll")}</p>
        </div>
      </div>
    </section>
  );
}
