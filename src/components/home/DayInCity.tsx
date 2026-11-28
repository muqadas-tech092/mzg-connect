"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useT } from "../LangProvider";
import SplitText from "../SplitText";
import type { Key } from "@/lib/i18n";

const PHOTOS = ["awning-street", "umbrella-stall", "signs-lane", "jewellers-signs", "night-shop"];
const LINES: Key[] = ["mz.day.l0", "mz.day.l1", "mz.day.l2", "mz.day.l3", "mz.day.l4", "mz.day.l5"];
const STOPS: { at: number; key: Key; icon: string }[] = [
  { at: 480, key: "mz.day.s0", icon: "☀" },
  { at: 780, key: "mz.day.s1", icon: "☼" },
  { at: 960, key: "mz.day.s2", icon: "◐" },
  { at: 1140, key: "mz.day.s3", icon: "✦" },
  { at: 1320, key: "mz.day.s4", icon: "☾" },
];
const MIN = 480;
const MAX = 1380;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/** Point on the sky arc (quadratic curve from the left horizon over the top to the right horizon). */
function arcPoint(t: number) {
  const p0 = [20, 118], p1 = [200, -70], p2 = [380, 118];
  const u = 1 - t;
  return { x: u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], y: u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1] };
}

/**
 * A story, not data: one day in a bazaar, from the shutters going up to the lit lanes at night.
 * Drag the time, tap a part of the day, or press Play. Opening hours are not collected, and the note says so.
 */
export default function DayInCity() {
  const { t } = useT();
  const [v, setV] = useState(MIN);
  const [playing, setPlaying] = useState(false);
  const raf = useRef(0);
  const last = useRef(0);

  useEffect(() => {
    if (!playing) return;
    last.current = performance.now();
    const step = (now: number) => {
      const dt = now - last.current;
      last.current = now;
      let done = false;
      setV((cur) => {
        const nx = cur + dt * 0.065; // about 14 seconds for the whole day
        if (nx >= MAX) {
          done = true;
          return MAX;
        }
        return nx;
      });
      if (done) setPlaying(false);
      else raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [playing]);

  const minutes = Math.round(v);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const photo = Math.min(PHOTOS.length - 1, Math.floor((v - MIN) / ((MAX - MIN) / PHOTOS.length)));
  const line = Math.min(LINES.length - 1, Math.floor((v - MIN) / 150));
  const tt = (v - MIN) / (MAX - MIN);
  const pt = arcPoint(tt);
  const night = clamp((v - 1000) / 340);
  const bulbs = clamp((v - 1030) / 120);
  const activeStop = STOPS.reduce((best, s, i) => (Math.abs(s.at - v) < Math.abs(STOPS[best].at - v) ? i : best), 0);
  const clock = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;

  return (
    <section className="mz-day mz-on-ink" id="day" data-badge="—" data-label={t("mz.day.tag")}>
      <div className="mz-bg">
        {PHOTOS.map((p, i) => (
          <Image key={p} src={`/images/bazaar/${p}.jpg`} alt="" fill sizes="100vw" className={i === photo ? "mz-on" : ""} style={{ objectFit: "cover" }} />
        ))}
        <i className="mz-day-tint" style={{ opacity: night * 0.55 }} />
        <div className="mz-day-bulbs" style={{ opacity: bulbs }} aria-hidden="true">
          {Array.from({ length: 14 }).map((_, i) => <b key={i} style={{ animationDelay: `${(i % 5) * 0.37}s` }} />)}
        </div>
      </div>
      <div className="mz-chap" style={{ borderColor: "rgba(239,232,218,.25)" }}>
        <span>{t("mz.day.chap")}</span>
        <span>{t("mz.day.tag")}</span>
      </div>
      <div className="mz-body">
        <div>
          <SplitText as="h2" text={t("mz.day.title")} />
          <p className="mz-day-how mz-mono">{t("mz.day.how")}</p>
        </div>

        <div className="mz-day-mid">
          <svg className="mz-sky" viewBox="0 0 400 130" aria-hidden="true">
            <path d="M20 118 Q200 -70 380 118" fill="none" stroke="rgba(239,232,218,.35)" strokeWidth="1.5" strokeDasharray="4 7" />
            <line x1="0" y1="118" x2="400" y2="118" stroke="rgba(239,232,218,.25)" />
            <circle cx={pt.x} cy={pt.y} r={night > 0.5 ? 11 : 14} fill={night > 0.5 ? "#e9efff" : "#ffcf70"} opacity="0.95" />
            <circle cx={pt.x} cy={pt.y} r={night > 0.5 ? 22 : 30} fill={night > 0.5 ? "#9fb3ff" : "#ffb347"} opacity="0.22" />
          </svg>
          <div className="mz-day-line" key={line}>
            <p className="mz-serif" aria-live="polite">{t(LINES[line])}</p>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 24, flexWrap: "wrap" }}>
          <div className="mz-note mz-mono">{t("mz.day.note")}</div>
          <div className="mz-clock" dir="ltr" aria-hidden="true">{clock}</div>
        </div>
      </div>

      <div className="mz-scrub">
        <div className="mz-day-stops" role="group" aria-label={t("mz.day.time")}>
          <button type="button" className="mz-day-play" onClick={() => { if (!playing && v >= MAX - 1) setV(MIN); setPlaying((p) => !p); }} aria-pressed={playing}>
            <i aria-hidden="true">{playing ? "❚❚" : "▶"}</i> {playing ? t("mz.day.pause") : t("mz.day.play")}
          </button>
          {STOPS.map((s, i) => (
            <button key={s.key} type="button" className={i === activeStop ? "on" : ""} onClick={() => { setPlaying(false); setV(s.at); }}>
              <i aria-hidden="true">{s.icon}</i> {t(s.key)}
            </button>
          ))}
        </div>
        <input type="range" min={MIN} max={MAX} step={5} value={v} onChange={(e) => { setPlaying(false); setV(+e.target.value); }} aria-label={t("mz.day.time")} aria-valuetext={clock} />
        <div className="mz-ticks mz-mono" dir="ltr"><span>08:00</span><span>11:00</span><span>14:00</span><span>17:00</span><span>20:00</span><span>23:00</span></div>
      </div>
    </section>
  );
}
