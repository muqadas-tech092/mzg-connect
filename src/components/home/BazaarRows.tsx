"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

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

/**
 * The three bazaars as big rows. On a mouse device a photo of the bazaar under the pointer pops up and follows the cursor
 * (tilting with its speed); because it re-checks on scroll, scrolling the page swaps the photo as rows pass under the cursor.
 * On touch screens each row shows its own photo inline, which pops in as the row scrolls into view.
 */
export default function BazaarRows({ rows, arrow }: { rows: BazaarRow[]; arrow: string }) {
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const card = pop.current;
    if (!el || !card || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let mx = 0, my = 0, x = 0, y = 0, vx = 0, has = false, raf = 0, cur = -1;

    const hit = () => {
      if (!has) return;
      const under = document.elementFromPoint(mx, my);
      const row = under?.closest?.("[data-bz]") as HTMLElement | null;
      const idx = row && el.contains(row) ? Number(row.dataset.bz) : -1;
      if (idx !== cur) {
        if (cur === -1 && idx !== -1) { x = mx; y = my; }
        cur = idx;
        setActive(idx);
      }
    };
    const frame = () => {
      const k = reduced ? 1 : 0.14;
      const nx = x + (mx - x) * k;
      vx = reduced ? 0 : Math.max(-14, Math.min(14, (nx - x) * 0.9));
      x = nx;
      y += (my - y) * k;
      card.style.transform = `translate3d(${x + 28}px, ${y - 130}px, 0) rotate(${vx}deg)`;
      raf = requestAnimationFrame(frame);
    };
    const onMove = (e: MouseEvent) => { mx = e.clientX; my = e.clientY; has = true; hit(); };
    const onLeave = () => { has = false; cur = -1; setActive(-1); };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("scroll", hit, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("scroll", hit);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div ref={root} className="mz-rows">
      {rows.map((r, i) => (
        <Link key={r.id} data-bz={i} className="mz-row mz-rv" href={r.href}>
          <span className="mz-mono">{r.letter}</span>
          <span className="mz-big">{r.name}</span>
          <span className="mz-mono mz-dim mz-hide-m">{r.note}</span>
          <span className="mz-mono">{r.count} <span className="mz-arr">{arrow}</span></span>
          <span className="mz-rowimg mz-img-rv" aria-hidden="true">
            <Image src={r.image} alt="" fill sizes="(max-width:900px) 100vw, 0px" style={{ objectFit: "cover", objectPosition: r.pos ?? "center" }} />
          </span>
        </Link>
      ))}
      <div ref={pop} className={`mz-pop${active >= 0 ? " on" : ""}`} aria-hidden="true">
        <div className="mz-pop-in">
          {rows.map((r, i) => (
            <Image key={r.id} src={r.image} alt="" fill sizes="320px" className={i === active ? "cur" : ""} style={{ objectFit: "cover", objectPosition: r.pos ?? "center" }} />
          ))}
          <span className="mz-mono mz-pop-tag">{active >= 0 ? rows[active].name : ""}</span>
        </div>
      </div>
    </div>
  );
}
