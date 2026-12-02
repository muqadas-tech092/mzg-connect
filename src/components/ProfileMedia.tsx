"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

export interface MediaItem {
  src: string;
  alt: string;
  caption?: string;
}

/**
 * Full-screen viewer shared by the photo gallery and the promotions grid.
 * Closes with the X button, Escape or a click outside the picture; arrows, keys and swipes move between images.
 * The picture is always shown whole (object-fit: contain), never cropped.
 */
function Lightbox({ items, index, onClose, onIndex, labels }: {
  items: MediaItem[];
  index: number;
  onClose: () => void;
  onIndex: (i: number) => void;
  labels: { close: string; prev: string; next: string; of: string };
}) {
  const [vis, setVis] = useState(false);
  const closing = useRef(false);
  const touchX = useRef<number | null>(null);
  const n = items.length;

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    setVis(false);
    window.setTimeout(onClose, 220);
  }, [onClose]);
  const go = useCallback((d: number) => onIndex((index + d + n) % n), [index, n, onIndex]);

  useEffect(() => {
    const id = requestAnimationFrame(() => setVis(true));
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => { cancelAnimationFrame(id); document.documentElement.style.overflow = prevOverflow; };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, go]);

  // warm the neighbours so next/previous feels instant
  useEffect(() => {
    if (n < 2) return;
    [1, -1].forEach((d) => { const im = new window.Image(); im.src = items[(index + d + n) % n].src; });
  }, [index, items, n]);

  const it = items[index];
  return (
    <div
      className={`mz-lbx${vis ? " on" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={it.alt}
      onClick={(e) => { if (e.target === e.currentTarget) close(); }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null || n < 2) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <button type="button" className="mz-lbx-x" onClick={close} aria-label={labels.close} autoFocus>✕</button>
      <figure className="mz-lbx-fig" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={it.src} src={it.src} alt={it.alt} className="mz-lbx-img" decoding="async" />
        {(it.caption || n > 1) && (
          <figcaption>
            {it.caption && <span>{it.caption}</span>}
            {n > 1 && <span className="mz-lbx-n">{index + 1} {labels.of} {n}</span>}
          </figcaption>
        )}
      </figure>
      {n > 1 && (
        <>
          <button type="button" className="mz-lbx-nav prev" onClick={() => go(-1)} aria-label={labels.prev}>←</button>
          <button type="button" className="mz-lbx-nav next" onClick={() => go(1)} aria-label={labels.next}>→</button>
        </>
      )}
    </div>
  );
}

type Labels = { close: string; prev: string; next: string; of: string; open: string };

function useViewer(items: MediaItem[]) {
  const [idx, setIdx] = useState<number | null>(null);
  const from = useRef<HTMLElement | null>(null);
  const open = (i: number, el: HTMLElement) => { from.current = el; setIdx(i); };
  const close = () => { setIdx(null); from.current?.focus(); };
  return { idx, open, close, setIdx, items };
}

/** Photo grid: cropped thumbnails, each opens the viewer. */
export function PhotoGrid({ items, labels }: { items: MediaItem[]; labels: Labels }) {
  const v = useViewer(items);
  return (
    <>
      <ul className="mz-pgrid">
        {items.map((m, i) => (
          <li key={m.src} className="mz-img-rv">
            <button type="button" onClick={(e) => v.open(i, e.currentTarget)} aria-label={`${labels.open}: ${m.alt}`}>
              <Image src={m.src} alt="" fill sizes="(min-width:1000px) 25vw, (min-width:600px) 33vw, 50vw" style={{ objectFit: "cover" }} />
            </button>
          </li>
        ))}
      </ul>
      {v.idx !== null && <Lightbox items={items} index={v.idx} onClose={v.close} onIndex={v.setIdx} labels={labels} />}
    </>
  );
}

/** Flyers and posts: thumbnails keep their own proportions, the viewer shows them uncropped. */
export function PromoGrid({ items, labels }: { items: (MediaItem & { kind: string; width?: number; height?: number })[]; labels: Labels }) {
  const v = useViewer(items);
  return (
    <>
      <ul className="mz-promos">
        {items.map((m, i) => (
          <li key={m.src}>
            <button type="button" onClick={(e) => v.open(i, e.currentTarget)} aria-label={`${labels.open}: ${m.caption || m.alt}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.src} alt="" loading="lazy" decoding="async" />
            </button>
            {m.caption && <p className="mz-promo-cap">{m.caption}</p>}
          </li>
        ))}
      </ul>
      {v.idx !== null && <Lightbox items={items} index={v.idx} onClose={v.close} onIndex={v.setIdx} labels={labels} />}
    </>
  );
}
