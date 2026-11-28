export type TrackType = "view" | "whatsapp" | "enquiry" | "call" | "directions";

/** Sends one anonymous counter increment. Never throws, never blocks the click. */
export function track(type: TrackType, slug: string) {
  try {
    const body = JSON.stringify({ type, slug });
    if (navigator.sendBeacon) navigator.sendBeacon("/api/events", new Blob([body], { type: "application/json" }));
    else void fetch("/api/events", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } });
  } catch {
    /* analytics must never break the page */
  }
}
