"use client";

import { useEffect, useState } from "react";

/** Small fixed chip showing the real number belonging to the section being read. Hidden on phones. */
export default function ChapterBadge({ initial, label }: { initial: number; label: string }) {
  const [state, setState] = useState<{ n: string; label: string }>({ n: String(initial), label });

  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-badge]");
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) setState({ n: (e.target as HTMLElement).dataset.badge ?? "", label: (e.target as HTMLElement).dataset.label ?? "" });
        }),
      { threshold: 0.35 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="mz-badge" aria-hidden="true">
      <b>{state.n}</b>
      <span className="mz-mono mz-dim">{state.label}</span>
    </div>
  );
}
