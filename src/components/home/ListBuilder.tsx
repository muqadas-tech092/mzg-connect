"use client";

import Link from "next/link";
import { useState } from "react";
import { CATEGORIES } from "@/data/businesses";
import { AREAS } from "@/lib/areas";
import { localizeCategory } from "@/lib/i18n";
import { useT } from "../LangProvider";

/**
 * Type your shop name, pick a category and a bazaar and watch your page take shape.
 * The same values then pre-fill the WhatsApp message to MZG CONNECT. Nothing is stored here.
 */
export default function ListBuilder({ waNumber }: { waNumber: string | null }) {
  const { lang, t } = useT();
  const [name, setName] = useState("");
  const [cat, setCat] = useState("");
  const [area, setArea] = useState("");
  const [burst, setBurst] = useState(0);

  const catLabel = cat ? localizeCategory(CATEGORIES.find((c) => c.id === cat)!, lang).label : "";
  const areaLabel = area ? t(AREAS.find((a) => a.id === area)!.key) : "";
  const meta = [catLabel || t("mz.listsec.exCat"), areaLabel || t("mz.listsec.exArea")].join(" · ");
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => [...w][0]).join("").toUpperCase();

  const message = t("mz.listsec.waMsg2", { name: name.trim(), bazaar: areaLabel, cat: catLabel });
  const wa = waNumber ? `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}` : null;
  const ready = name.trim().length > 1;

  return (
    <div className="mz-lb">
      <div className="mz-lb-form">
        <p className="mz-lb-try mz-mono">{t("mz.listsec.try")}</p>
        <label>
          <span className="mz-mono">{t("mz.listsec.fName")}</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("mz.listsec.exName")} maxLength={60} autoComplete="off" />
        </label>
        <div className="mz-lb-two">
          <label>
            <span className="mz-mono">{t("mz.listsec.fCat")}</span>
            <select value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="">—</option>
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{localizeCategory(c, lang).label}</option>)}
            </select>
          </label>
          <label>
            <span className="mz-mono">{t("mz.listsec.fArea")}</span>
            <select value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="">—</option>
              {AREAS.map((a) => <option key={a.id} value={a.id}>{t(a.key)}</option>)}
            </select>
          </label>
        </div>
        <div className="mz-btnrow" style={{ marginTop: 22 }}>
          {wa && (
            <a className="mz-btn mz-lb-wa" href={wa} target="_blank" rel="noopener noreferrer" onClick={() => setBurst((b) => b + 1)}>
              {t("mz.listsec.wa")}
              {burst > 0 && <span key={burst} className="mz-lb-burst" aria-hidden="true">{Array.from({ length: 10 }).map((_, i) => <i key={i} style={{ ["--a" as string]: `${i * 36}deg` }} />)}</span>}
            </a>
          )}
          <Link className="mz-btn mz-lb-form-btn" href="/list-your-business">{t("mz.listsec.cta")}</Link>
        </div>
        <p className="mz-mono mz-lb-note">{t("mz.listsec.reassure")}</p>
      </div>

      <figure className="mz-lb-demo" aria-label={t("mz.listsec.exLabel")}>
        <figcaption className="mz-mono">{t("mz.listsec.exLabel")}</figcaption>
        <div className={`mz-list-card${ready ? " live" : ""}`}>
          <div className="mz-list-card-logo" aria-hidden="true">
            {ready ? <b key={initials} className="mz-lb-ini">{initials}</b> : <span>{t("mz.listsec.exLogo")}</span>}
          </div>
          <div className="mz-list-card-name mz-serif" key={name}>{name.trim() || t("mz.listsec.exName")}</div>
          <div className="mz-mono mz-list-card-meta" key={meta}>{meta}</div>
          <div className="mz-list-card-btns" aria-hidden="true">
            <span className="mz-list-fake p">{t("mz.listsec.exWa")}</span>
            <span className="mz-list-fake">{t("mz.listsec.exMap")}</span>
          </div>
          {ready && <span className="mz-lb-stamp mz-mono" aria-hidden="true">{t("mz.listsec.stamp")}</span>}
        </div>
      </figure>
    </div>
  );
}
