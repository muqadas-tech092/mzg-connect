import { NextResponse } from "next/server";
import { answer, type AssistState } from "@/lib/assistant";
import { listBusinesses } from "@/lib/repository";
import type { Business } from "@/lib/types";

export const runtime = "nodejs";

// Best-effort, per-instance rate limit: 20 messages per IP per minute.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 20;
}

// The business list changes rarely: reuse it for 30 seconds instead of querying the database on every message.
let cache: { at: number; list: Business[] } | null = null;
async function businesses(): Promise<Business[]> {
  if (cache && Date.now() - cache.at < 30_000) return cache.list;
  const list = await listBusinesses();
  cache = { at: Date.now(), list };
  return list;
}

const TOPIC_IDS = new Set(["clothing", "shoes", "crockery", "books", "salon", "drycleaning", "photo", "drinks", "health", "electronics"]);

function cleanState(v: unknown): AssistState {
  if (!v || typeof v !== "object") return {};
  const o = v as Record<string, unknown>;
  const s: AssistState = {};
  if (typeof o.topic === "string" && TOPIC_IDS.has(o.topic)) s.topic = o.topic;
  if (typeof o.area === "string" && /^[a-z-]{1,40}$/.test(o.area)) s.area = o.area;
  if (o.awaiting === "area") s.awaiting = "area";
  return s;
}

/**
 * POST /api/assistant { message, state?, slug?, coords? }
 * Answers only from the business records in the database. No API key and no outside service is needed.
 */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return NextResponse.json({ error: "rate" }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 4_000) return NextResponse.json({ error: "tooLong" }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "bad" }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) return NextResponse.json({ error: "empty" }, { status: 422 });
  if (message.length > 300) return NextResponse.json({ error: "tooLong" }, { status: 413 });

  const slug = typeof body.slug === "string" && /^[a-z0-9-]{1,80}$/.test(body.slug) ? body.slug : undefined;
  const c = body.coords as { lat?: unknown; lng?: unknown } | undefined;
  const coords =
    c && typeof c.lat === "number" && typeof c.lng === "number" && Math.abs(c.lat) <= 90 && Math.abs(c.lng) <= 180 ? { lat: c.lat, lng: c.lng } : undefined;

  try {
    const list = await businesses();
    return NextResponse.json(answer({ message, state: cleanState(body.state), slug, coords }, list));
  } catch (err) {
    console.error("[assistant] failed:", err);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
