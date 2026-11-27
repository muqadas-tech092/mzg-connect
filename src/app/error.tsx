"use client";

import { useT } from "@/components/LangProvider";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const { t } = useT();
  return (
    <section className="mz-on-ink" style={{ background: "var(--ink)", minHeight: "80svh", padding: "170px var(--pad) 100px" }}>
      <h1 className="mz-serif" style={{ fontSize: "clamp(40px,6vw,90px)" }}>{t("err.title")}</h1>
      <div className="mz-btnrow"><button type="button" onClick={reset} className="mz-btn p">{t("err.retry")}</button></div>
    </section>
  );
}
