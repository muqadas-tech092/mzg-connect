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
 */
export default function BazaarScroll({ rows, cta }: { rows: BazaarRow[]; cta: string }) {
  const outer = useRef<HTMLElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const dots = useRef<(HTMLSpanElement | null)[]>([]);
  const n = rows.length;

  useEffect(() => {
    const el = outer.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;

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
        const last = i === n - 1;
        const g = ease(clamp((v + 1) / 0.75)); // opening
        const back = last ? 0 : ease(clamp((v - 0.25) / 0.75)); // receding
        const s = Math.max(1 - g, back); // 0 = full screen, 1 = small card
        const visible = v > -1 && (last || v < 1);
        panel.style.visibility = visible ? "visible" : "hidden";
        const media = panel.firstElementChild as HTMLElement;
        media.style.clipPath = `inset(${s * SMALL_V}% ${s * SMALL_H}% ${s * SMALL_V}% ${s * SMALL_H}% round ${s * 26}px)`;
        media.style.opacity = String(1 - back * 0.85);
        const img = media.firstElementChild as HTMLElement;
        img.style.transform = `scale(${1 + s * 0.3}) translate3d(0, ${(v < 0 ? -1 : 1) * s * 4}%, 0)`;
        const txt = panel.lastElementChild as HTMLElement;
        const o = Math.min(g, 1 - back);
        txt.style.opacity = String(o);
        txt.style.transform = `translate3d(0, ${(1 - g) * 70 - back * 50}px, 0)`;
        txt.style.pointerEvents = o > 0.7 ? "auto" : "none";
        if (Math.abs(v) < bestV) { bestV = Math.abs(v); best = i; }
      });
      dots.current.forEach((d, i) => d?.classList.toggle("on", i === best));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [n]);

  return (
    <section ref={outer} className="mz-bs" style={{ height: `${(n + 1) * 100}svh` }}>
      <div className="mz-bs-in">
        {rows.map((r, i) => (
          <div key={r.id} ref={(e) => { panels.current[i] = e; }} className="mz-bs-p" style={{ zIndex: i + 1 }}>
            <div className="mz-bs-media">
              <Image src={r.image} alt="" fill sizes="100vw" priority={i === 0} style={{ objectFit: "cover", objectPosition: r.pos ?? "center" }} />
              <i className="mz-bs-shade" />
            </div>
            <div className="mz-bs-txt">
              <span className="mz-mono">{r.letter} · {r.note}</span>
              <h3 className="mz-serif">{r.name}</h3>
              <p className="mz-mono">{r.count}</p>
              <Link className="mz-btn p" href={r.href}>{cta}</Link>
            </div>
          </div>
        ))}
        <div className="mz-bs-dots" aria-hidden="true">
          {rows.map((r, i) => <span key={r.id} ref={(e) => { dots.current[i] = e; }} className="mz-mono">{r.letter}</span>)}
        </div>
      </div>
    </section>
  );
}
