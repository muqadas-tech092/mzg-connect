"use client";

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

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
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
      <header className={`mz-head ${solid ? "solid" : ""}`}>
        <Link className="mz-brand" href="/" dir="ltr">
          <b>MZG</b>
          <span className="mz-mono">
            MZG Connect
            <br />
            <span style={{ opacity: 0.6 }}>{t("mz.brand.sub")}</span>
          </span>
        </Link>
        <div className="mz-pills">
          <Link className="mz-pill mz-hide-m" href="/businesses">{t("mz.search")}</Link>
          <button type="button" className="mz-pill" onClick={toggleLang} disabled={pending} lang={lang === "ur" ? "en" : "ur"} aria-label={t("lang.switchLabel")}>
            {t("lang.switchTo")}
          </button>
          <button ref={openRef} type="button" className="mz-pill" aria-expanded={open} aria-controls="mz-menu" onClick={() => setOpen(true)}>
            {t("mz.menu")}
          </button>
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
