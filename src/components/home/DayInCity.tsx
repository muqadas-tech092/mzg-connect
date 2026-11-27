"use client";

import Image from "next/image";
import { useState } from "react";
import { useT } from "../LangProvider";
import SplitText from "../SplitText";
import type { Key } from "@/lib/i18n";

const PHOTOS = ["awning-street", "umbrella-stall", "signs-lane", "jewellers-signs", "night-shop"];
const LINES: Key[] = ["mz.day.l0", "mz.day.l1", "mz.day.l2", "mz.day.l3", "mz.day.l4", "mz.day.l5"];
const MIN = 480;
const MAX = 1380;

/** Time-of-day story. It carries no business data: opening hours are not collected yet, and the note says so. */
export default function DayInCity() {
  const { t } = useT();
  const [v, setV] = useState(MIN);
  const h = Math.floor(v / 60);
  const m = v % 60;
  const photo = Math.min(PHOTOS.length - 1, Math.floor((v - MIN) / ((MAX - MIN) / PHOTOS.length)));
  const line = Math.min(LINES.length - 1, Math.floor((v - MIN) / 150));

  return (
    <section className="mz-day mz-on-ink" id="day" data-badge="—" data-label={t("mz.day.tag")}>
      <div className="mz-bg">
        {PHOTOS.map((p, i) => (
          <Image key={p} src={`/images/bazaar/${p}.jpg`} alt="" fill sizes="100vw" className={i === photo ? "mz-on" : ""} style={{ objectFit: "cover" }} />
        ))}
      </div>
      <div className="mz-chap" style={{ borderColor: "rgba(239,232,218,.25)" }}>
        <span>{t("mz.day.chap")}</span>
        <span>{t("mz.day.tag")}</span>
      </div>
      <div className="mz-body">
        <div>
          <SplitText as="h2" text={t("mz.day.title")} />
          <p className="mz-serif" style={{ fontSize: "clamp(24px,3vw,40px)", marginTop: 20, maxWidth: "22ch", color: "#d9d0be" }} aria-live="polite">{t(LINES[line])}</p>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 24, flexWrap: "wrap" }}>
          <div className="mz-note mz-mono">{t("mz.day.note")}</div>
          <div className="mz-clock" dir="ltr" aria-hidden="true">{String(h).padStart(2, "0")}:{String(m).padStart(2, "0")}</div>
        </div>
      </div>
      <div className="mz-scrub">
        <input type="range" min={MIN} max={MAX} step={10} value={v} onChange={(e) => setV(+e.target.value)} aria-label={t("mz.day.time")} aria-valuetext={`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`} />
        <div className="mz-ticks mz-mono" dir="ltr"><span>08:00</span><span>11:00</span><span>14:00</span><span>17:00</span><span>20:00</span><span>23:00</span></div>
      </div>
    </section>
  );
}
