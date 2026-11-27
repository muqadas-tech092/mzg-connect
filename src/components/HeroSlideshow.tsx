"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import HeroMotion from "./HeroMotion";
import Magnetic from "./Magnetic";
import { useT } from "./LangProvider";
import type { Business } from "@/lib/types";

const SLIDES = [
  { src: "/images/bazaar/night-shop.jpg", pos: "center 55%" },
  { src: "/images/bazaar/umbrella-stall.jpg", pos: "center 40%" },
  { src: "/images/bazaar/awning-street.jpg", pos: "center 60%" },
  { src: "/images/bazaar/jewellers-signs.jpg", pos: "center 30%" },
  { src: "/images/bazaar/waistcoats.jpg", pos: "center" },
];
const INTERVAL = 6500;
const pad = (n: number) => String(n + 1).padStart(2, "0");

export default function HeroSlideshow({ businesses }: { businesses: Business[] }) {
  const { t, lang } = useT();
  const reduced = !!useReducedMotion();
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState(SLIDES.length - 1);
  const root = useRef<HTMLElement>(null);
  const rtl = lang === "ur";

  const go = (n: number) => {
    setPrev(i);
    setI(n);
  };

  useEffect(() => {
    const id = setInterval(() => {
      setPrev(i);
      setI((n) => (n + 1) % SLIDES.length);
    }, INTERVAL);
    return () => clearInterval(id);
  }, [i]);

  // cursor spotlight + gentle parallax, driven by CSS variables (no re-renders)
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = root.current;
    if (!el || reduced) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
    el.style.setProperty("--px", String((x / r.width - 0.5) * 2));
    el.style.setProperty("--py", String((y / r.height - 0.5) * 2));
  };

  return (
    <section
      ref={root}
      id="hero"
      onPointerMove={onMove}
      className="relative h-[100svh] min-h-[640px] overflow-hidden bg-teal"
      style={{ ["--mx" as string]: "70%", ["--my" as string]: "35%", ["--px" as string]: "0", ["--py" as string]: "0" }}
    >
      {/* slide stack: previous photo stays put while the new one wipes in */}
      <div className="absolute -inset-6" style={{ transform: "translate3d(calc(var(--px) * -14px), calc(var(--py) * -10px), 0)", transition: "transform .5s ease-out" }}>
        <Image src={SLIDES[prev].src} alt="" fill sizes="100vw" className="object-cover" style={{ objectPosition: SLIDES[prev].pos }} />
        <motion.div
          key={i}
          className="absolute inset-0"
          initial={reduced ? false : { clipPath: rtl ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)" }}
          animate={{ clipPath: "inset(0 0 0 0)" }}
          transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
        >
          <motion.div
            className="absolute inset-0"
            initial={reduced ? false : { scale: 1.2 }}
            animate={{ scale: 1.04 }}
            transition={{ duration: INTERVAL / 1000 + 1, ease: "easeOut" }}
          >
            <Image src={SLIDES[i].src} alt="" fill priority={i === 0} sizes="100vw" className="object-cover" style={{ objectPosition: SLIDES[i].pos }} />
          </motion.div>
        </motion.div>
      </div>

      {/* cursor spotlight */}
      <div className="pointer-events-none absolute inset-0 mix-blend-soft-light" style={{ background: "radial-gradient(520px circle at var(--mx) var(--my), rgba(255,255,255,.35), transparent 65%)" }} />
      <HeroMotion />

      <div className="pointer-events-none relative z-10 flex h-full flex-col justify-end pb-44 pt-24">
        <div className="container-x">
          <motion.p initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.7 }} className="eyebrow !text-white font-bold [text-shadow:0_0_2px_rgba(0,0,0,.95),0_1px_3px_rgba(0,0,0,.9),0_2px_14px_rgba(0,0,0,.85)]">
            {t("hero.eyebrow")}
          </motion.p>
          <motion.span
            aria-hidden="true"
            initial={reduced ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.5, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="mt-2 block h-0.5 w-16 origin-left rounded bg-white rtl:origin-right shadow-[0_0_6px_rgba(0,0,0,.7)]"
          />
          <h1 className="sr-only">{t("hero.title")}</h1>
          <motion.p initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }} className="mb-8 mt-4 max-w-lg text-sm font-medium text-white sm:text-base [text-shadow:0_0_2px_rgba(0,0,0,.95),0_1px_3px_rgba(0,0,0,.9),0_2px_14px_rgba(0,0,0,.85)]">
            {t("hero.sub")}
          </motion.p>
          <motion.div initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 0.6 }} className="pointer-events-auto flex flex-wrap gap-3">
            <Magnetic><Link href="/businesses" className="btn-primary">{t("hero.explore")}</Link></Magnetic>
            <Link href="/#map" className="btn-ghost !border-white !bg-black/35 !text-white backdrop-blur-sm">{t("hero.map")}</Link>
          </motion.div>
        </div>
      </div>

      {/* slide index + progress */}
      <div className="absolute bottom-24 left-0 right-0 z-20">
        <div dir="ltr" className="container-x flex items-center gap-4" role="group" aria-label="Slides">
          <span className="font-display text-2xl tabular-nums text-white [text-shadow:0_0_2px_rgba(0,0,0,.95),0_1px_3px_rgba(0,0,0,.9),0_2px_14px_rgba(0,0,0,.85)]">
            {pad(i)}<span className="text-white/70"> / {pad(SLIDES.length - 1)}</span>
          </span>
          <div className="flex gap-2">
            {SLIDES.map((_, n) => (
              <button key={n} type="button" onClick={() => go(n)} aria-label={`${n + 1} / ${SLIDES.length}`} aria-current={n === i} className="h-1 w-8 overflow-hidden rounded bg-white/25 sm:w-12">
                {n === i && <motion.span key={`p${i}`} className="block h-full origin-left bg-gold" initial={{ scaleX: reduced ? 1 : 0 }} animate={{ scaleX: 1 }} transition={{ duration: INTERVAL / 1000, ease: "linear" }} />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* business chips (glass) */}
      <div className="absolute inset-x-0 bottom-4 z-20">
        <ul className="container-x flex gap-2 overflow-x-auto pb-2" aria-label={t("home.featTitle")}>
          {businesses.map((b, n) => (
            <motion.li key={b.id} className="shrink-0" initial={reduced ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3 + n * 0.07, duration: 0.5 }}>
              <Link href={`/businesses/${b.slug}`} className="flex items-center gap-2 rounded-full border border-white/25 bg-white/10 py-1.5 pe-4 ps-1.5 text-xs font-semibold text-ivory backdrop-blur-md transition-colors hover:border-gold hover:bg-white/20">
                <span className="grid h-7 w-7 place-items-center overflow-hidden rounded-full bg-white">
                  {b.logo ? <Image src={b.logo} alt="" width={28} height={28} className="h-full w-full object-contain" /> : <span className="text-[10px] text-teal">{b.name[0]}</span>}
                </span>
                <span className="whitespace-nowrap">{b.name}</span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
