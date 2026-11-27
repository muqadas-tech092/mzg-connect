"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CATEGORIES } from "@/data/businesses";
import { localizeCategory } from "@/lib/i18n";
import { useT } from "./LangProvider";
import Magnetic from "./Magnetic";
import HeroMotion from "./HeroMotion";
import type { Business } from "@/lib/types";
import type { Hero3DHandle } from "./city/Google3DHero";

const Google3DHero = dynamic(() => import("./city/Google3DHero"), { ssr: false });
const ProceduralCityHero = dynamic(() => import("./city/ProceduralCityHero"), { ssr: false });

export default function Hero({ businesses }: { businesses: Business[] }) {
  const { lang, t } = useT();
  const reduced = !!useReducedMotion();
  const [mode, setMode] = useState<"checking" | "3d" | "city" | "fallback">("checking");
  const [selected, setSelected] = useState<string | null>(null);
  const mapRef = useRef<Hero3DHandle>(null);

  useEffect(() => {
    const saveData = (navigator as any).connection?.saveData;
    let webgl = false;
    try {
      const c = document.createElement("canvas");
      webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {}
    if (saveData || !webgl) setMode("fallback");
    else setMode("city");
  }, []);

  const active = businesses.find((b) => b.id === selected) ?? null;
  const activeCatRaw = active ? CATEGORIES.find((c) => c.id === active.category) : null;
  const activeCat = activeCatRaw ? localizeCategory(activeCatRaw, lang) : null;

  return (
    <section id="hero" className="relative h-[100svh] min-h-[640px] overflow-hidden bg-teal">
      {mode === "3d" && (
        <div className="absolute inset-0" aria-hidden={false}>
          <Google3DHero ref={mapRef} businesses={businesses} reducedMotion={reduced} onSelect={setSelected} onError={() => setMode("fallback")} />
        </div>
      )}
      {mode === "city" && (
        <div className="absolute inset-0">
          <ProceduralCityHero ref={mapRef} businesses={businesses} reducedMotion={reduced} onSelect={setSelected} selectedId={selected} onError={() => setMode("fallback")} />
        </div>
      )}
      {mode === "fallback" && (
        <div className="absolute inset-0 bg-gradient-to-b from-teal to-forest">
          <Image src="/images/bazaar/awning-street.jpg" alt="" fill priority sizes="100vw" className="object-cover opacity-30" />
        </div>
      )}

      {/* legibility overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-teal/80 via-teal/20 to-teal/70" />
      <HeroMotion />

      <div className="pointer-events-none relative z-10 flex h-full flex-col justify-end pb-14 pt-24 sm:justify-center sm:pb-0">
        <div className="container-x">
          <motion.p initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.7 }} className="eyebrow">
            {t("hero.eyebrow")}
          </motion.p>
          <motion.span
            aria-hidden="true"
            initial={reduced ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.5, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="mt-2 block h-0.5 w-16 origin-left rounded bg-gold rtl:origin-right"
          />
          <h1 className="mt-3 max-w-2xl font-display text-4xl leading-[1.05] text-ivory sm:text-6xl" aria-label={t("hero.title")}>
            {t("hero.title").split(" ").map((w, i) => (
              <span key={i} aria-hidden="true">
                <motion.span
                  className="inline-block"
                  initial={reduced ? false : { opacity: 0, y: 36, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.35 + i * 0.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                >
                  {w}
                </motion.span>{" "}
              </span>
            ))}
          </h1>
          <motion.p initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.8 }} className="mt-4 max-w-lg text-sm text-ivory/80 sm:text-base">
            {t("hero.sub")}
          </motion.p>
          <motion.div initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95, duration: 0.6 }} className="pointer-events-auto mt-7 flex flex-wrap gap-3">
            <Magnetic><Link href="/businesses" className="btn-primary">{t("hero.explore")}</Link></Magnetic>
            <Link href="/#map" className="btn-ghost">{t("hero.map")}</Link>
          </motion.div>
        </div>
      </div>

      {(mode === "3d" || mode === "city") && (
        <div className="absolute bottom-24 right-5 z-20 flex flex-col gap-2 sm:bottom-28 sm:right-8 rtl:right-auto rtl:left-5 sm:rtl:left-8">
          {([[1, t("hero.zoomIn"), "+"], [-1, t("hero.zoomOut"), "−"]] as const).map(([dir, label, glyph]) => (
            <button key={label} type="button" aria-label={label} onClick={() => mapRef.current?.zoom(dir > 0 ? 0.7 : 1.4)} className="grid h-10 w-10 place-items-center rounded-full bg-ivory/90 text-lg font-semibold text-teal shadow hover:bg-white">
              {glyph}
            </button>
          ))}
        </div>
      )}

      {/* Fallback list so every business is still reachable without 3D */}
      {mode === "fallback" && (
        <p className="absolute bottom-20 left-0 right-0 z-10 text-center text-xs text-ivory/70">{t("hero.fallback")}</p>
      )}

      {mode !== "checking" && (
        <div className="absolute inset-x-0 bottom-4 z-20">
          <ul className="container-x flex gap-2 overflow-x-auto pb-2" aria-label={t("search.eyebrow")}>
            {businesses.map((b) => (
              <li key={b.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setSelected(selected === b.id ? null : b.id)}
                  aria-pressed={selected === b.id}
                  className={`flex items-center gap-2 rounded-full py-1.5 pe-4 ps-1.5 text-xs font-semibold shadow transition-colors ${selected === b.id ? "bg-terracotta text-white" : "bg-ivory/90 text-teal hover:bg-white"}`}
                >
                  <span className="grid h-7 w-7 place-items-center overflow-hidden rounded-full bg-white">
                    {b.logo ? <Image src={b.logo} alt="" width={28} height={28} className="h-full w-full object-contain" /> : <span className="text-[10px]">{b.name[0]}</span>}
                  </span>
                  <span className="whitespace-nowrap">{b.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <AnimatePresence>
        {active && (
          <motion.aside
            key={active.id}
            role="dialog" aria-label={t("hero.preview", { name: active.name })}
            initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 24 }} transition={{ duration: 0.3 }}
            className="absolute inset-x-4 bottom-24 z-30 overflow-hidden rounded-2xl bg-white shadow-lift sm:inset-x-auto sm:bottom-28 sm:left-8 sm:w-[340px] sm:rtl:left-auto sm:rtl:right-8"
          >
            <div className="relative aspect-[16/8] bg-sand">
              <Image src={active.cover || "/images/placeholder-cover.svg"} alt="" fill sizes="340px" className="object-cover" />
              <button type="button" onClick={() => setSelected(null)} aria-label={t("hero.close")} className="absolute right-2 top-2 rtl:right-auto rtl:left-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-teal">✕</button>
            </div>
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: activeCat?.color }}>{activeCat?.label}</p>
              <h2 className="mt-1 font-display text-xl text-teal">{active.name}</h2>
              <p className="mt-2 line-clamp-3 text-sm text-charcoal/75">{active.shortIntro}</p>
              <Link href={`/businesses/${active.slug}`} className="btn-primary mt-4">{t("hero.view")}</Link>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </section>
  );
}
