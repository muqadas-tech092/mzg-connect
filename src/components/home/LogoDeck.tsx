"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

export interface DeckItem {
  slug: string;
  name: string;
  logo: string;
  catId: string;
  catLabel: string;
  address: string | null;
}

export interface DeckText {
  all: string;
  search: string;
  none: string;
  view: string;
  count: string; // "{n}" placeholder replaced here
  filterLabel: string;
}

/**
 * Interactive shop index: filter by category, search by name, tilt-on-hover cards.
 * Each card is one big link to the shop's profile.
 */
export default function LogoDeck({ items, text }: { items: DeckItem[]; text: DeckText }) {
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");

  const cats = useMemo(() => {
    const seen = new Map<string, string>();
    items.forEach((i) => !seen.has(i.catId) && seen.set(i.catId, i.catLabel));
    return [...seen].map(([id, label]) => ({ id, label }));
  }, [items]);

  const shown = items.filter((i) => (cat === "all" || i.catId === cat) && i.name.toLowerCase().includes(q.trim().toLowerCase()));

  const tilt = (e: React.MouseEvent<HTMLElement>) => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--rx", `${(-py * 9).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(px * 11).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${((px + 0.5) * 100).toFixed(0)}%`);
    el.style.setProperty("--gy", `${((py + 0.5) * 100).toFixed(0)}%`);
  };
  const untilt = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <div className="mz-deck">
      <div className="mz-deck-bar">
        <div className="mz-deck-chips" role="group" aria-label={text.filterLabel}>
          <button type="button" className={cat === "all" ? "on" : ""} onClick={() => setCat("all")}>{text.all}</button>
          {cats.map((c) => (
            <button key={c.id} type="button" className={cat === c.id ? "on" : ""} onClick={() => setCat(c.id)}>{c.label}</button>
          ))}
        </div>
        <label className="mz-deck-search">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={text.search} aria-label={text.search} autoComplete="off" />
        </label>
      </div>
      <p className="mz-mono mz-dim mz-deck-count" aria-live="polite">{text.count.replace("{n}", String(shown.length))}</p>

      <ul className="mz-deck-grid">
        <AnimatePresence mode="popLayout">
          {shown.map((b, i) => (
            <motion.li
              key={b.slug}
              layout
              initial={{ opacity: 0, y: 40, scale: 0.92 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "0px 0px -8% 0px" }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 220, damping: 26, delay: Math.min(i, 5) * 0.05 }}
            >
              <Link href={`/businesses/${b.slug}`} className="mz-card" onMouseMove={tilt} onMouseLeave={untilt}>
                <span className="mz-card-top mz-mono">
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span>{b.catLabel}</span>
                </span>
                <span className="mz-card-logo">
                  <Image src={b.logo} alt="" fill sizes="(max-width:700px) 60vw, 260px" style={{ objectFit: "contain" }} />
                </span>
                <span className="mz-card-name mz-serif">{b.name}</span>
                {b.address && <span className="mz-card-addr mz-mono">{b.address}</span>}
                <span className="mz-card-go mz-mono">
                  <span>{text.view}</span>
                  <i aria-hidden="true">→</i>
                </span>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {shown.length === 0 && <p className="mz-deck-none mz-serif">{text.none}</p>}
    </div>
  );
}
