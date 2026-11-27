"use client";

import { useRef, useState } from "react";
import { DICT, localizeCategory, type Key } from "@/lib/i18n";
import { CATEGORIES } from "@/data/businesses";
import { useT } from "./LangProvider";

interface Props {
  /** True when a database is configured, so the form can be stored online. */
  online: boolean;
  /** Digits-only WhatsApp number of MZG CONNECT, if configured. */
  waNumber: string | null;
}

const STEP_KEYS: Key[] = ["mz.lp.step1", "mz.lp.step2", "mz.lp.step3"];

export default function ListingForm({ online, waNumber }: Props) {
  const { lang, t } = useT();
  const formRef = useRef<HTMLFormElement>(null);
  const [step, setStep] = useState(0);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<{ code: string; field?: string } | null>(null);

  const collect = () => {
    const f = new FormData(formRef.current!);
    const g = (k: string) => String(f.get(k) ?? "");
    return {
      businessName: g("businessName"), ownerName: g("ownerName"), category: g("category"), whatsapp: g("whatsapp"), phone: g("phone"),
      address: g("address"), mapUrl: g("mapUrl"), description: g("description"), services: g("services"),
      facebook: g("facebook"), instagram: g("instagram"), consent: f.get("consent") === "on", company: g("company"),
    };
  };

  /** Validates only the fields of the visible step before moving on. */
  const next = () => {
    const el = formRef.current?.querySelector<HTMLElement>(`[data-step="${step}"]`);
    const fields = [...(el?.querySelectorAll<HTMLInputElement>("input,select,textarea") ?? [])];
    if (fields.every((f) => f.reportValidity())) setStep((s) => Math.min(STEP_KEYS.length - 1, s + 1));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!online) return;
    setError(null);
    setState("sending");
    try {
      const res = await fetch("/api/listings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(collect()) });
      if (res.ok) {
        setState("done");
        return;
      }
      const j = await res.json().catch(() => ({}));
      setError({ code: j.error ?? "server", field: j.field });
    } catch {
      setError({ code: "server" });
    }
    setState("idle");
  }

  function viaWhatsapp() {
    if (!waNumber || !formRef.current) return;
    const d = collect();
    const cat = CATEGORIES.find((c) => c.id === d.category);
    const lines = [
      t("list.waMsg"),
      `${t("list.name")}: ${d.businessName}`,
      `${t("list.owner")}: ${d.ownerName}`,
      cat ? `${t("list.category")}: ${localizeCategory(cat, lang).label}` : "",
      `${t("list.whatsapp")}: ${d.whatsapp}`,
      d.phone && `${t("list.phone")}: ${d.phone}`,
      `${t("list.address")}: ${d.address}`,
      d.mapUrl && `${t("list.mapUrl")}: ${d.mapUrl}`,
      `${t("list.description")}: ${d.description}`,
      d.services && `${t("list.services")}: ${d.services}`,
    ].filter(Boolean);
    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
  }

  if (!online && !waNumber) {
    return <p className="mz-empty" role="status">{t("list.closed")}</p>;
  }

  if (state === "done") {
    return (
      <div className="mz-empty" role="status">
        <h2 className="mz-serif" style={{ fontSize: 44 }}>{t("list.successTitle")}</h2>
        <p style={{ marginTop: 12 }}>{t("list.successBody")}</p>
        <div className="mz-btnrow"><button type="button" className="mz-btn" onClick={() => { formRef.current?.reset(); setStep(0); setState("idle"); }}>{t("list.another")}</button></div>
      </div>
    );
  }

  const errorText = (code: string) => {
    const k = `list.err.${code}` as Key;
    return k in DICT.en ? t(k) : t("list.err.server");
  };
  const bad = (f: string) => (error?.field === f ? true : undefined);
  const ltr = lang === "ur" ? { textAlign: "right" as const } : undefined;
  const hide = (n: number) => (step === n ? "mz-step mz-on" : "mz-step");

  return (
    <form ref={formRef} onSubmit={onSubmit} className="mz-wiz" aria-describedby={error ? "list-error" : undefined}>
      <div className="mz-chap" style={{ margin: "0 calc(var(--pad) * -1)" }}>
        <span>{t("mz.lp.application")}</span>
        <span aria-live="polite">{`0${step + 1} / 0${STEP_KEYS.length}`}</span>
      </div>
      <h2 className="mz-serif" style={{ fontSize: "clamp(34px,4.4vw,64px)", marginTop: 30 }}>{t(STEP_KEYS[step])}</h2>

      <div className={hide(0)} data-step="0">
        <label className="mz-field"><span>{t("list.name")}</span><input name="businessName" required maxLength={120} aria-invalid={bad("businessName")} /></label>
        <label className="mz-field"><span>{t("list.owner")}</span><input name="ownerName" required maxLength={120} autoComplete="name" aria-invalid={bad("ownerName")} /></label>
        <label className="mz-field"><span>{t("list.category")}</span>
          <select name="category" required defaultValue="" aria-invalid={bad("category")}>
            <option value="" disabled>{t("list.choose")}</option>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{localizeCategory(c, lang).label}</option>)}
          </select>
        </label>
        <label className="mz-field"><span>{t("list.address")}</span><input name="address" required maxLength={300} aria-invalid={bad("address")} /></label>
      </div>

      <div className={hide(1)} data-step="1">
        <label className="mz-field"><span>{t("list.whatsapp")}</span>
          <input name="whatsapp" required type="tel" inputMode="tel" dir="ltr" placeholder="03001234567" maxLength={30} autoComplete="tel" aria-invalid={bad("whatsapp")} style={ltr} />
          <span style={{ marginTop: 6, textTransform: "none" }}>{t("list.whatsappHint")}</span>
        </label>
        <label className="mz-field"><span>{t("list.phone")}</span><input name="phone" type="tel" inputMode="tel" dir="ltr" maxLength={30} aria-invalid={bad("phone")} style={ltr} /></label>
        <label className="mz-field"><span>{t("list.mapUrl")}</span><input name="mapUrl" type="url" dir="ltr" placeholder="https://maps.app.goo.gl/…" maxLength={500} aria-invalid={bad("mapUrl")} style={ltr} /></label>
        <label className="mz-field"><span>{t("list.facebook")}</span><input name="facebook" type="url" dir="ltr" maxLength={300} aria-invalid={bad("facebook")} style={ltr} /></label>
        <label className="mz-field"><span>{t("list.instagram")}</span><input name="instagram" type="url" dir="ltr" maxLength={300} aria-invalid={bad("instagram")} style={ltr} /></label>
      </div>

      <div className={hide(2)} data-step="2">
        <label className="mz-field"><span>{t("list.description")}</span>
          <textarea name="description" required rows={3} maxLength={2000} aria-invalid={bad("description")} />
          <span style={{ marginTop: 6, textTransform: "none" }}>{t("list.descriptionHint")}</span>
        </label>
        <label className="mz-field"><span>{t("list.services")}</span>
          <input name="services" maxLength={600} />
          <span style={{ marginTop: 6, textTransform: "none" }}>{t("list.servicesHint")}</span>
        </label>
        <label className="mz-mono" style={{ display: "flex", gap: 10, alignItems: "flex-start", margin: "20px 0", textTransform: "none", letterSpacing: 0, fontSize: 15 }}>
          <input name="consent" type="checkbox" required aria-invalid={bad("consent")} style={{ marginTop: 4, accentColor: "var(--saffron)" }} />
          <span>{t("list.consent")}</span>
        </label>
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" style={{ position: "absolute", left: -9999, height: 0, width: 0, overflow: "hidden" }}>
        <label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label>
      </div>

      {error && <p id="list-error" role="alert" className="mz-empty" style={{ borderColor: "#9b2c2c", color: "#7a1f1f" }}>{errorText(error.code)}</p>}

      <div className="mz-btnrow">
        {step > 0 && <button type="button" className="mz-btn" onClick={() => setStep((s) => s - 1)}>{t("mz.lp.back")}</button>}
        {step < STEP_KEYS.length - 1 ? (
          <button type="button" className="mz-btn p" onClick={next}>{t("mz.lp.next")}</button>
        ) : (
          <>
            {online && <button type="submit" disabled={state === "sending"} className="mz-btn p">{state === "sending" ? t("list.sending") : t("list.submit")}</button>}
            {waNumber && <button type="button" onClick={() => formRef.current?.reportValidity() && viaWhatsapp()} className={online ? "mz-btn" : "mz-btn p"}>{t("list.viaWhatsapp")}</button>}
          </>
        )}
      </div>
    </form>
  );
}
