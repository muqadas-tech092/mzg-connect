"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { UI, welcome } from "@/lib/assistant-text";
import { track } from "@/lib/track";
import { useT } from "./LangProvider";

interface Card {
  name: string;
  slug: string;
  category: string;
  address: string | null;
  logo: string | null;
  profileUrl: string;
  whatsappUrl: string | null;
  distanceKm?: number;
}
interface Msg {
  id: number;
  from: "bot" | "me";
  text: string;
  cards?: Card[];
}
interface State {
  topic?: string;
  area?: string;
  awaiting?: "area";
}

/**
 * MZG Assistant: a floating chat for the whole site. Every answer comes from /api/assistant, which reads the real
 * business records. On a shop profile it knows which shop the visitor is looking at.
 */
export default function Assistant({ shops }: { shops: { slug: string; name: string }[] }) {
  const { lang } = useT();
  const ui = UI[lang];
  const pathname = usePathname();
  const slug = useMemo(() => pathname.match(/^\/businesses\/([a-z0-9-]+)\/?$/)?.[1], [pathname]);
  const shopName = slug ? shops.find((s) => s.slug === slug)?.name : undefined;

  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [chips, setChips] = useState<string[]>([]);
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const [asked, setAsked] = useState(false);
  const state = useRef<State>({});
  const coords = useRef<{ lat: number; lng: number } | null>(null);
  const id = useRef(1);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // greeting: general on most pages, about the shop when a profile is open
  useEffect(() => {
    state.current = {};
    setMsgs([{ id: id.current++, from: "bot", text: welcome(lang, shopName) }]);
    setChips(shopName ? [...ui.onShop] : [...ui.start]);
    setAsked(false);
  }, [lang, shopName]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing, open]);

  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 250);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  async function send(raw: string) {
    const message = raw.trim().slice(0, 300);
    if (!message || typing) return;
    setAsked(true);
    setText("");
    setChips([]);
    setMsgs((m) => [...m, { id: id.current++, from: "me", text: message }]);
    setTyping(true);
    const started = Date.now();
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message, state: state.current, slug, coords: coords.current ?? undefined }),
      });
      if (res.status === 429) throw new Error("rate");
      if (!res.ok) throw new Error("fail");
      const data = (await res.json()) as { reply: string; cards: Card[]; suggestions: string[]; state: State };
      await new Promise((r) => setTimeout(r, Math.max(0, 550 - (Date.now() - started)))); // a short, natural pause
      state.current = data.state ?? {};
      setMsgs((m) => [...m, { id: id.current++, from: "bot", text: data.reply, cards: data.cards }]);
      setChips(data.suggestions ?? []);
    } catch (e) {
      setMsgs((m) => [...m, { id: id.current++, from: "bot", text: (e as Error).message === "rate" ? ui.rate : ui.error }]);
    } finally {
      setTyping(false);
    }
  }

  function shareLocation() {
    if (!navigator.geolocation) return send(lang === "ur" ? "میرے قریب دکانیں" : "shops near me");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        coords.current = { lat: p.coords.latitude, lng: p.coords.longitude };
        void send(lang === "ur" ? "میرے قریب دکانیں" : "shops near me");
      },
      () => setMsgs((m) => [...m, { id: id.current++, from: "bot", text: ui.locationDenied }]),
      { maximumAge: 60_000, timeout: 10_000 },
    );
  }

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <button type="button" className={`mz-asst-fab${open ? " hide" : ""}`} onClick={() => setOpen(true)} aria-label={ui.open} aria-expanded={open}>
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" fill="currentColor" /></svg>
        <span className="mz-asst-pulse" aria-hidden="true" />
      </button>

      <section className={`mz-asst${open ? " open" : ""}`} role="dialog" aria-label={ui.title} aria-hidden={!open} inert={!open || undefined}>
        <header>
          <div>
            <b>{ui.title}</b>
            <span>{ui.sub}</span>
          </div>
          <button type="button" onClick={() => setOpen(false)} aria-label={ui.close}>×</button>
        </header>

        <div className="mz-asst-body" ref={box} aria-live="polite">
          {msgs.map((m) => (
            <div key={m.id} className={`mz-asst-m ${m.from}`}>
              <p>{m.text}</p>
              {m.cards && m.cards.length > 0 && (
                <ul className="mz-asst-cards">
                  {m.cards.map((c) => (
                    <li key={c.slug}>
                      <span className="mz-asst-logo">{c.logo ? <Image src={c.logo} alt="" width={44} height={44} style={{ objectFit: "contain", width: "auto", height: "auto", maxWidth: "100%", maxHeight: "100%" }} /> : c.name[0]}</span>
                      <span className="mz-asst-info">
                        <b>{c.name}</b>
                        <em>{c.category}{c.distanceKm !== undefined ? ` · ${c.distanceKm} ${ui.away}` : ""}</em>
                        {c.address && <small>{c.address}</small>}
                      </span>
                      <span className="mz-asst-act">
                        <Link href={c.profileUrl} onClick={() => setOpen(false)}>{ui.viewProfile}</Link>
                        {c.whatsappUrl && <a href={c.whatsappUrl} target="_blank" rel="noopener noreferrer" className="wa" onClick={() => track("whatsapp", c.slug)}>{ui.whatsapp}</a>}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          {typing && (
            <div className="mz-asst-m bot" role="status" aria-label={ui.typing}>
              <p className="mz-asst-dots"><i /><i /><i /></p>
            </div>
          )}
        </div>

        <div className="mz-asst-foot">
          {chips.length > 0 && (
            <div className="mz-asst-chips">
              {chips.map((c) => <button key={c} type="button" onClick={() => send(c)}>{c}</button>)}
              {!asked || state.current.awaiting === "area" ? <button type="button" className="loc" onClick={shareLocation} title={ui.locationAsk}>📍 {ui.shareLocation}</button> : null}
            </div>
          )}
          <form onSubmit={(e) => { e.preventDefault(); void send(text); }}>
            <input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder={ui.placeholder} maxLength={300} autoComplete="off" aria-label={ui.placeholder} dir="auto" />
            <button type="submit" disabled={!text.trim() || typing} aria-label={ui.send}>→</button>
          </form>
        </div>
      </section>
    </>
  );
}
