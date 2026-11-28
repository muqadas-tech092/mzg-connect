"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const SCRAMBLE_SEL = ".mz-pill, .mz-chip, .mz-btn, .mz-menu li a .mz-serif";
const GLYPHS = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789#%/";

/**
 * Two small motion effects, both skipped for reduced motion:
 *  - count-up: `.mz-cnt` elements count their first number from 0 when they scroll into view
 *  - scramble: Latin labels (pills, chips, buttons, menu links) re-type themselves on hover
 */
export default function Effects() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // ---- count-up -------------------------------------------------
    const done = new WeakSet<Element>();
    const run = (el: Element) => {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let node: Text | null = null;
      while (w.nextNode()) {
        if (/\d/.test((w.currentNode as Text).data)) {
          node = w.currentNode as Text;
          break;
        }
      }
      if (!node) return;
      const target$ = node;
      const full = target$.data;
      const m = full.match(/\d+/);
      if (!m || m.index === undefined) return;
      const target = parseInt(m[0], 10);
      if (!target) return;
      const pre = full.slice(0, m.index);
      const post = full.slice(m.index + m[0].length);
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / 1300);
        const v = Math.round(target * (1 - Math.pow(1 - p, 3)));
        target$.data = pre + v + post;
        if (p < 1) requestAnimationFrame(step);
        else target$.data = full;
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting && !done.has(e.target)) {
            done.add(e.target);
            io.unobserve(e.target);
            run(e.target);
          }
        }),
      { threshold: 0.6 },
    );
    const scan = () => document.querySelectorAll(".mz-cnt").forEach((e) => !done.has(e) && io.observe(e));
    // wait for the opening sequence, so the count is actually seen
    const timer = setTimeout(scan, document.documentElement.classList.contains("mz-opening") ? 2600 : 400);

    // ---- scramble on hover ---------------------------------------
    const busy = new WeakSet<Element>();
    const onOver = (ev: MouseEvent) => {
      if (document.documentElement.lang === "ur") return;
      const el = (ev.target as Element | null)?.closest?.(SCRAMBLE_SEL);
      if (!el || busy.has(el)) return;
      const kids = [...el.childNodes];
      if (kids.length !== 1 || kids[0].nodeType !== 3) return; // plain text only
      const node = kids[0] as Text;
      const orig = node.data;
      if (!/[A-Za-z]/.test(orig)) return;
      busy.add(el);
      const t0 = performance.now();
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / 520);
        const keep = Math.floor(p * orig.length);
        node.data = orig
          .split("")
          .map((c, i) => (i < keep || !/[A-Za-z0-9]/.test(c) ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
          .join("");
        if (p < 1) requestAnimationFrame(step);
        else {
          node.data = orig;
          busy.delete(el);
        }
      };
      requestAnimationFrame(step);
    };
    document.addEventListener("mouseover", onOver);

    return () => {
      clearTimeout(timer);
      io.disconnect();
      document.removeEventListener("mouseover", onOver);
    };
  }, [pathname]);

  return null;
}
