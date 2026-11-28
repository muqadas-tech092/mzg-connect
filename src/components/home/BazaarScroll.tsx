"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

export interface BazaarRow {
  id: string;
  letter: string;
  name: string;
  note: string;
  count: string;
  href: string;
  /** Button text for this bazaar when it differs from the shared one. */
  cta?: string;
  image: string;
  pos?: string;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (x: number) => 1 - Math.pow(1 - x, 3);
const SMALL_V = 22; // % inset (top/bottom) of the small card a photo starts from
const SMALL_H = 30; // % inset (left/right)

/**
 * Scroll-pinned sequence: each bazaar's photo and name rise from a small card to fill the whole screen as you scroll,
 * hold, then shrink back and fade as the next bazaar arrives. The last one stays until the section scrolls away.
 * Extras: letter-by-letter name, a huge outlined letter behind it, a light that follows the pointer, a slow zoom,
 * a big counter and a side index you can click to jump between bazaars.
 */
export default function BazaarScroll({ rows, cta, split = true, hint = "" }: { rows: BazaarRow[]; cta: string; split?: boolean; hint?: string }) {
  const outer = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const counter = useRef<HTMLSpanElement>(null);
  const n = rows.length;

  useEffect(() => {
    const el = outer.current;
    const box = inner.current;
    if (!el || !box || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = -1;

    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? clamp(-r.top / span) : 0;
      const t = p * (n + 0.6) - 0.6; // 0 = first photo fully open
      let best = 0, bestV = 9;
      panels.current.forEach((panel, i) => {
        if (!panel) return;
        const v = t - i;
        const isLast = i === n - 1;
        const g = ease(clamp((v + 1) / 0.75)); // opening
        const back = isLast ? 0 : ease(clamp((v - 0.25) / 0.75)); // receding
        const s = Math.max(1 - g, back); // 0 = full screen, 1 = small card
        const visible = v > -1 && (isLast || v < 1);
        panel.style.visibility = visible ? "visible" : "hidden";
        if (!visible) return;
        const media = panel.children[0] as HTMLElement;
        media.style.clipPath = `inset(${s * SMALL_V}% ${s * SMALL_H}% ${s * SMALL_V}% ${s * SMALL_H}% round ${s * 26}px)`;
        media.style.opacity = String(1 - back * 0.85);
        const img = media.firstElementChild as HTMLElement;
        const slow = 0.07 * clamp((v + 1) / 2); // slow zoom while the photo is open
        img.style.transform = `scale(${1 + s * 0.3 + slow}) translate3d(0, ${(v < 0 ? -1 : 1) * s * 4}%, 0)`;
        const o = Math.min(g, 1 - back);
        const big = panel.children[1] as HTMLElement;
        big.style.opacity = String(o * 0.9);
        big.style.transform = `translate3d(${(1 - g) * 22 - back * 18}vw, ${-v * 7}vh, 0) rotate(${-v * 3}deg)`;
        const txt = panel.children[2] as HTMLElement;
        txt.style.opacity = String(Math.min(1, o * 1.4));
        txt.style.pointerEvents = o > 0.7 ? "auto" : "none";
        const chars = txt.querySelectorAll<HTMLElement>(".mz-bs-ch");
        chars.forEach((c, k) => {
          const gk = clamp(g * 1.7 - k * 0.07);
          const bk = clamp(back * 1.7 - (chars.length - k) * 0.05);
          c.style.transform = `translate3d(0, ${(1 - ease(gk)) * 110 - ease(bk) * 80}%, 0)`;
        });
        const sub = txt.querySelectorAll<HTMLElement>(".mz-bs-sub");
        sub.forEach((c, k) => {
          const gk = clamp(g * 1.5 - 0.35 - k * 0.12);
          c.style.opacity = String(gk * (1 - back));
          c.style.transform = `translate3d(0, ${(1 - gk) * 24}px, 0)`;
        });
        if (Math.abs(v) < bestV) {
          bestV = Math.abs(v);
          best = i;
        }
      });
      if (best !== last) {
        last = best;
        items.current.forEach((d, i) => d?.classList.toggle("on", i === best));
        if (counter.current) counter.current.textContent = String(best + 1).padStart(2, "0");
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    const onMove = (e: PointerEvent) => {
      const b = box.getBoundingClientRect();
      box.style.setProperty("--mx", `${e.clientX - b.left}px`);
      box.style.setProperty("--my", `${e.clientY - b.top}px`);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    box.addEventListener("pointermove", onMove);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      box.removeEventListener("pointermove", onMove);
    };
  }, [n]);

  const jump = (i: number) => {
    const el = outer.current;
    if (!el) return;
    const span = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const p = (i + 0.6) / (n + 0.6);
    window.scrollTo({ top: top + p * span, behavior: "smooth" });
  };

  return (
    <section ref={outer} className="mz-bs" style={{ height: `${(n + 1) * 100}svh` }}>
      <div ref={inner} className="mz-bs-in">
        {rows.map((r, i) => (
          <div key={r.id} ref={(e) => { panels.current[i] = e; }} className="mz-bs-p" style={{ zIndex: i + 1 }}>
            <div className="mz-bs-media">
              <Image src={r.image} alt="" fill sizes="100vw" priority={i === 0} style={{ objectFit: "cover", objectPosition: r.pos ?? "center" }} />
              <i className="mz-bs-shade" />
              <i className="mz-bs-spot" />
            </div>
            <div className="mz-bs-big mz-serif" aria-hidden="true">{r.letter}</div>
            <div className="mz-bs-txt">
              <span className="mz-bs-sub mz-mono">{r.letter} · {r.note}</span>
              <h3 className="mz-serif" aria-label={r.name}>
                {split ? (
                  r.name.split(" ").map((w, wi) => (
                    <span key={wi} className="mz-bs-wd" aria-hidden="true">
                      {[...w].map((ch, ci) => <span key={ci} className="mz-bs-ch">{ch}</span>)}{" "}
                    </span>
                  ))
                ) : (
                  <span className="mz-bs-wd"><span className="mz-bs-ch">{r.name}</span></span>
                )}
              </h3>
              <div className="mz-bs-chips">
                {r.count && <span className="mz-bs-sub mz-mono mz-bs-chip">{r.count}</span>}
                <Link className="mz-bs-sub mz-btn p" href={r.href}>{r.cta ?? cta} <i aria-hidden="true">→</i></Link>
              </div>
            </div>
          </div>
        ))}
        <div className="mz-bs-count mz-mono" aria-hidden="true"><span ref={counter}>01</span> / {String(n).padStart(2, "0")}</div>
        <nav className="mz-bs-nav" aria-label="Bazaars">
          {rows.map((r, i) => (
            <button key={r.id} ref={(e) => { items.current[i] = e; }} type="button" className={`mz-mono${i === 0 ? " on" : ""}`} onClick={() => jump(i)}>
              <b>{r.letter}</b><span>{r.name}</span>
            </button>
          ))}
        </nav>
        {hint && <p className="mz-bs-hint mz-mono" aria-hidden="true">{hint}</p>}
      </div>
    </section>
  );
}
