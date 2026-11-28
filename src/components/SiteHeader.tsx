"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { LANG_COOKIE, type Key } from "@/lib/i18n";
import { useT } from "./LangProvider";

const NAV: { n: string; key: Key; href: string; meta: "listed" | "cats" | "free" | "" }[] = [
  { n: "01", key: "mz.menu.shops", href: "/businesses", meta: "listed" },
  { n: "02", key: "nav.categories", href: "/categories", meta: "cats" },
  { n: "03", key: "nav.list", href: "/list-your-business", meta: "free" },
  { n: "04", key: "mz.menu.about", href: "/about", meta: "" },
];

/** Pages that open with a dark photographic hero; elsewhere the header is solid from the start. */
const HERO_PATHS = ["/", "/businesses", "/categories", "/list-your-business", "/about", "/contact"];
const hasHero = (p: string) => HERO_PATHS.includes(p) || p.startsWith("/businesses/") || p.startsWith("/categories/");

export default function SiteHeader({ count, catCount }: { count: number; catCount: number }) {
  const { lang, t } = useT();
  const pathname = usePathname();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);

  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      // tuck away while reading downwards, come back as soon as the visitor scrolls up
      if (y > 220 && y > lastY + 6) setHidden(true);
      else if (y < lastY - 6 || y <= 220) setHidden(false);
      lastY = y;
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) closeRef.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        openRef.current?.focus();
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  const toggleLang = () => {
    const next = lang === "ur" ? "en" : "ur";
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    start(() => router.refresh());
  };

  const solid = scrolled || !hasHero(pathname);
  const meta = (m: string) => (m === "listed" ? t("mz.menu.listed", { n: count }) : m === "cats" ? String(catCount) : m === "free" ? t("mz.menu.free") : "");

  return (
    <>
      <header className={`mz-head ${solid ? "solid" : ""}${scrolled ? " compact" : ""}${hidden && !open ? " hide" : ""}`}>
        <div className="mz-hbar">
          <Link className="mz-brand" href="/" dir="ltr" aria-label="MZG Connect">
            <b className="mz-lt"><Image src="/logo/mzg-logo.webp" alt="" width={600} height={350} priority /></b>
            <span className="mz-wm">MZG Connect</span>
          </Link>

          <nav className="mz-hnav" aria-label="Primary">
            {NAV.slice(0, 2).concat(NAV[3]).map((l) => (
              <Link key={l.href} href={l.href} className={pathname === l.href || pathname.startsWith(l.href + "/") ? "on" : ""}>
                {t(l.key)}
              </Link>
            ))}
          </nav>

          <div className="mz-hact">
            <Link className="mz-ibtn" href="/businesses" aria-label={t("mz.search")} title={t("mz.search")}>
              <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M13 13l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </Link>
            <button type="button" className="mz-ibtn mz-lang" onClick={toggleLang} disabled={pending} lang={lang === "ur" ? "en" : "ur"} aria-label={t("lang.switchLabel")}>
              {t("lang.switchTo")}
            </button>
            <Link className="mz-cta" href="/list-your-business">
              {t("mz.chip.list")}
            </Link>
            <button ref={openRef} type="button" className="mz-ibtn mz-ibtn-menu" aria-expanded={open} aria-controls="mz-menu" aria-label={t("mz.menu")} onClick={() => setOpen(true)}>
              <i className="mz-burger" aria-hidden="true"><b /><b /></i>
            </button>
          </div>
        </div>
      </header>

      <nav id="mz-menu" className={`mz-menu ${open ? "open" : ""}`} aria-label="Main menu" aria-hidden={!open} inert={!open || undefined}>
        <div className="mz-menu-top">
          <span className="mz-mono" dir="ltr">MZG Connect</span>
          <button ref={closeRef} type="button" className="mz-pill" onClick={() => { setOpen(false); openRef.current?.focus(); }}>{t("mz.close")}</button>
        </div>
        <ol>
          {NAV.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={() => setOpen(false)}>
                <span className="mz-mono">{l.n}</span>
                <span className="mz-serif">{t(l.key)}</span>
                <span className="mz-mono mz-dim">{meta(l.meta)}</span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="mz-menu-foot mz-mono">
          <span>{t("mz.menu.address")}</span>
          <Link href="/contact" onClick={() => setOpen(false)}>{t("nav.contact")}</Link>
        </div>
      </nav>
    </>
  );
}
