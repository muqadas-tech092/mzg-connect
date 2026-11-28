"use client";

import { useEffect, useRef } from "react";

/**
 * Once-per-session opening: two shop shutters, the MZG wordmark and a counter, then the shutters part.
 * The inline script in the layout adds `mz-opening` to <html> (home page, first visit, motion allowed);
 * this component only plays the sequence and then removes that class. CSS does the rest.
 */
export default function Preloader({ count }: { count: number }) {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const db = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const el = root.current;
    if (!el || !html.classList.contains("mz-opening")) return;
    let raf = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const start = performance.now();
    const DUR = 1700;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / DUR);
      const e = 1 - Math.pow(1 - p, 3);
      if (num.current) num.current.textContent = String(Math.round(e * 100)).padStart(3, "0");
      if (db.current) db.current.textContent = String(Math.round(e * count));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        timers.push(setTimeout(() => el.classList.add("go"), 260));
        timers.push(setTimeout(() => html.classList.remove("mz-opening"), 1500));
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      html.classList.remove("mz-opening");
    };
  }, [count]);

  return (
    <div ref={root} className="mz-pre" aria-hidden="true" dir="ltr">
      <div className="mz-pre-shut mz-pre-l" />
      <div className="mz-pre-shut mz-pre-r" />
      <div className="mz-pre-cap mz-pre-t mz-mono">
        <span>MZG Connect<br /><em>Muzaffargarh · Punjab</em></span>
        <span>Shop by shop<br /><em>Local business directory</em></span>
        <span className="mz-pre-r2">Listed: <span ref={db}>0</span><br /><em>Opening the bazaar</em></span>
      </div>
      <div className="mz-pre-wm">
        <span style={{ ["--i" as string]: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="mz-pre-logo" src="/logo/mzg-logo.webp" alt="" width={600} height={350} />
        </span>
      </div>
      <div className="mz-pre-cap mz-pre-b mz-mono">
        <span>Your city.<br />Your businesses.</span>
        <span className="mz-pre-r2">Loading<br /><span ref={num}>000</span> / 100</span>
      </div>
    </div>
  );
}
