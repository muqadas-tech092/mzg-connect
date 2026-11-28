"use client";

import { useEffect } from "react";

/**
 * Scroll-linked and pointer-linked motion, skipped for reduced motion:
 *  - a thin reading-progress line at the top of the page
 *  - the big MZG mark in the hero drifts and the shop profile photo has a slow parallax
 *  - on mouse devices, a ring follows the pointer, grows over links and shows an arrow over photos and rows
 */
export default function ScrollFx() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // ---- progress line + parallax ---------------------------------
    const bar = document.createElement("div");
    bar.className = "mz-prog";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      const mark = document.querySelector<HTMLElement>(".mz-hero .mz-mark");
      if (mark) mark.style.transform = `translate3d(0, ${Math.min(y, 900) * 0.16}px, 0)`;
      const hero = document.querySelector<HTMLElement>(".mz-prof-hero > img");
      if (hero) hero.style.transform = `translate3d(0, ${Math.min(y, 900) * 0.14}px, 0) scale(1.08)`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    // ---- pointer ring ---------------------------------------------
    let cleanupCursor = () => {};
    if (window.matchMedia("(pointer: fine)").matches) {
      const ring = document.createElement("div");
      ring.className = "mz-cur";
      ring.setAttribute("aria-hidden", "true");
      ring.innerHTML = "<span>↗</span>";
      document.body.appendChild(ring);
      let tx = -100, ty = -100, x = -100, y = -100, loop = 0, shown = false;
      const move = (e: MouseEvent) => {
        tx = e.clientX;
        ty = e.clientY;
        if (!shown) {
          shown = true;
          x = tx;
          y = ty;
          ring.classList.add("on");
        }
        const t = e.target as Element | null;
        ring.classList.toggle("link", !!t?.closest?.("a[href], button, input, select, label, summary"));
        ring.classList.toggle("view", !!t?.closest?.(".mz-ph, .mz-it, .mz-row, .mz-wall a"));
      };
      const frame = () => {
        x += (tx - x) * 0.18;
        y += (ty - y) * 0.18;
        ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        loop = requestAnimationFrame(frame);
      };
      const leave = () => {
        shown = false;
        ring.classList.remove("on");
      };
      window.addEventListener("mousemove", move, { passive: true });
      document.addEventListener("mouseleave", leave);
      loop = requestAnimationFrame(frame);
      cleanupCursor = () => {
        cancelAnimationFrame(loop);
        window.removeEventListener("mousemove", move);
        document.removeEventListener("mouseleave", leave);
        ring.remove();
      };
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      bar.remove();
      cleanupCursor();
    };
  }, []);

  return null;
}
