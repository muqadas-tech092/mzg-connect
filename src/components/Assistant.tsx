"use client";

import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { UI, welcome, type QuickId } from "@/lib/assistant-text";
import { useT } from "./LangProvider";
import BusinessMiniCard, { type MiniCard } from "./assistant/BusinessMiniCard";
import Mascot from "./assistant/Mascot";
import QuickActions from "./assistant/QuickActions";

interface Msg {
  id: number;
  from: "bot" | "me";
  text: string;
  cards?: MiniCard[];
}
interface State {
  topic?: string;
  area?: string;
  awaiting?: "area";
}
type Mode = "closed" | "open" | "min";

/**
 * MZG Assistant: the mascot launcher and chat window. Every answer comes from /api/assistant, which reads the real
 * business records. On a shop profile it knows which shop the visitor is looking at.
 */
export default function Assistant({ shops }: { shops: { slug: string; name: string }[] }) {
  const { lang: siteLang } = useT();
  const [uiLang, setUiLang] = useState<"en" | "ur">(siteLang);
  const ui = UI[uiLang];
  const pathname = usePathname();
  const slug = useMemo(() => pathname.match(/^\/businesses\/([a-z0-9-]+)\/?$/)?.[1], [pathname]);
  const shopName = slug ? shops.find((s) => s.slug === slug)?.name : undefined;

  const [mode, setMode] = useState<Mode>("closed");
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
  const win = useRef<HTMLElement>(null);

  // the chat follows the site language until the visitor flips its own switch
  useEffect(() => setUiLang(siteLang), [siteLang]);

  // greeting: general on most pages, about the shop when a profile is open. Only restarts while the chat is still untouched.
  useEffect(() => {
    if (asked && !shopName) return;
    state.current = {};
    setMsgs([{ id: id.current++, from: "bot", text: welcome(uiLang, shopName) }]);
    setChips(shopName ? [...ui.onShop] : []);
    setAsked(false);
  }, [uiLang, shopName]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing, mode]);

  useEffect(() => {
    if (mode === "open") setTimeout(() => input.current?.focus({ preventScroll: true }), 300);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && mode !== "closed" && setMode("closed");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);

  // phones: keep the input above the on-screen keyboard
  useEffect(() => {
    const vv = window.visualViewport;
    const el = win.current;
    if (!vv || !el || mode === "closed") return;
    const fit = () => {
      const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      el.style.setProperty("--mz-kb", `${kb}px`);
      el.style.setProperty("--mz-vvh", `${vv.height}px`);
    };
    fit();
    vv.addEventListener("resize", fit);
    vv.addEventListener("scroll", fit);
    return () => {
      vv.removeEventListener("resize", fit);
      vv.removeEventListener("scroll", fit);
    };
  }, [mode]);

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
      const data = (await res.json()) as { reply: string; cards: MiniCard[]; suggestions: string[]; state: State };
      await new Promise((r) => setTimeout(r, Math.max(0, 600 - (Date.now() - started)))); // a short, natural pause
      state.current = data.state ?? {};
      setMsgs((m) => [...m, { id: id.current++, from: "bot", text: data.reply, cards: data.cards }]);
      setChips(data.suggestions ?? []);
    } catch (e) {
      setMsgs((m) => [...m, { id: id.current++, from: "bot", text: (e as Error).message === "rate" ? ui.rate : ui.error }]);
    } finally {
      setTyping(false);
    }
  }

  function quick(qid: QuickId) {
    if (qid === "ask") {
      setAsked(true);
      setMsgs((m) => [...m, { id: id.current++, from: "bot", text: ui.askPrompt }]);
      setTimeout(() => input.current?.focus(), 100);
      return;
    }
    void send(ui.quick.find((q) => q.id === qid)?.q ?? "");
  }

  function shareLocation() {
    const q = uiLang === "ur" ? "میرے قریب دکانیں" : "shops near me";
    if (!navigator.geolocation) return void send(q);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        coords.current = { lat: p.coords.latitude, lng: p.coords.longitude };
        void send(q);
      },
      () => setMsgs((m) => [...m, { id: id.current++, from: "bot", text: ui.locationDenied }]),
      { maximumAge: 60_000, timeout: 10_000 },
    );
  }

  if (pathname.startsWith("/admin")) return null;

  const showQuick = !asked && !shopName && msgs.length === 1;

  return (
    <>
      <div className={`mz-asst-launch${mode !== "closed" ? " hide" : ""}`}>
        <span id="mz-asst-tip" role="tooltip" className="mz-asst-tip">{ui.tooltip}</span>
        <button type="button" className="mz-asst-fab" onClick={() => setMode("open")} aria-label={ui.open} aria-describedby="mz-asst-tip" aria-expanded={mode !== "closed"}>
          <Mascot size={44} className="float" />
          <i className="mz-asst-online" aria-hidden="true" />
        </button>
      </div>

      <section ref={win} className={`mz-asst ${mode}`} role="dialog" aria-label={ui.title} aria-hidden={mode === "closed"} inert={mode === "closed" || undefined}>
        <header
          onClick={(e) => { if (mode === "min" && !(e.target as Element).closest("button")) setMode("open"); }}
          role={mode === "min" ? "button" : undefined}
          tabIndex={mode === "min" ? 0 : undefined}
          aria-label={mode === "min" ? ui.restore : undefined}
          onKeyDown={(e) => { if (mode === "min" && (e.key === "Enter" || e.key === " ")) setMode("open"); }}
        >
          <span className="mz-asst-avatar"><Mascot size={38} /></span>
          <div className="mz-asst-title">
            <b>{ui.title}</b>
            <span>{ui.tag}</span>
            <small><i aria-hidden="true" />{ui.online}</small>
          </div>
          <div className="mz-asst-ctl">
            <button type="button" onClick={() => setMode(mode === "min" ? "open" : "min")} aria-label={mode === "min" ? ui.restore : ui.minimize}>
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">{mode === "min" ? <path d="M3 10l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M3 8h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />}</svg>
            </button>
            <button type="button" onClick={() => setMode("closed")} aria-label={ui.close}>
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </div>
        </header>

        <div className="mz-asst-body" ref={box} aria-live="polite">
          {msgs.map((m) => (
            <div key={m.id} className={`mz-asst-row ${m.from}`}>
              {m.from === "bot" && <Mascot size={30} className="av" />}
              <div className="mz-asst-col">
                <div className={`mz-asst-m ${m.from}`}><p>{m.text}</p></div>
                {m.cards && m.cards.length > 0 && (
                  <ul className="mz-asst-cards">
                    {m.cards.map((c) => <BusinessMiniCard key={c.slug} c={c} ui={ui} onNavigate={() => setMode("min")} />)}
                  </ul>
                )}
              </div>
            </div>
          ))}
          {showQuick && <QuickActions items={ui.quick.map((q) => ({ id: q.id, label: q.label }))} onPick={quick} />}
          {typing && (
            <div className="mz-asst-row bot" role="status" aria-label={ui.typing}>
              <Mascot size={30} className="av" />
              <div className="mz-asst-col"><div className="mz-asst-m bot"><p className="mz-asst-dots"><i /><i /><i /></p></div></div>
            </div>
          )}
        </div>

        <div className="mz-asst-foot">
          {chips.length > 0 && (
            <div className="mz-asst-chips">
              {chips.map((c) => <button key={c} type="button" onClick={() => send(c)}>{c}</button>)}
              {state.current.awaiting === "area" && <button type="button" className="loc" onClick={shareLocation} title={ui.locationAsk}>📍 {ui.shareLocation}</button>}
            </div>
          )}
          <form onSubmit={(e) => { e.preventDefault(); void send(text); }}>
            <input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder={ui.placeholder} maxLength={300} autoComplete="off" enterKeyHint="send" aria-label={ui.placeholder} dir="auto" />
            <button type="button" className="lang" onClick={() => setUiLang(uiLang === "en" ? "ur" : "en")} aria-label={ui.langLabel} title={ui.langLabel}>{ui.langBtn}</button>
            <button type="submit" className="send" disabled={!text.trim() || typing} aria-label={ui.send}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5L4 12z" fill="currentColor" /></svg>
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
