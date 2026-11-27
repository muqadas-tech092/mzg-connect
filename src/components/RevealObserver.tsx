"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Adds the "in" class to .mz-rv / .mz-img-rv / .mz-split elements as they scroll into view.
 * Re-scans after route changes and when new nodes (e.g. search results) appear.
 * With reduced motion (or no IntersectionObserver) everything is shown at once.
 */
export default function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    const sel = ".mz-rv, .mz-img-rv, .mz-split";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      document.querySelectorAll(sel).forEach((e) => e.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    // Wait until React has hydrated, otherwise the added class shows up as a hydration mismatch in development.
    const scan = () => document.querySelectorAll(sel).forEach((e) => !e.classList.contains("in") && io.observe(e));
    let t: ReturnType<typeof setTimeout>;
    const later = () => {
      clearTimeout(t);
      t = setTimeout(scan, 250);
    };
    later();
    const mo = new MutationObserver(later);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      clearTimeout(t);
      mo.disconnect();
      io.disconnect();
    };
  }, [pathname]);

  return null;
}
