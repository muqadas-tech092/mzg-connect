import { NextResponse } from "next/server";
import { connectDB, hasDatabase } from "@/lib/db";
import { EventCounterModel } from "@/lib/models/EventCounter";

export const runtime = "nodejs";

const TYPES = new Set(["view", "whatsapp", "enquiry", "call", "directions"]);

// Best-effort, per-instance limit: 60 events per IP per minute.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 60;
}

/** POST /api/events { type, slug } — adds 1 to an anonymous daily counter. */
export async function POST(req: Request) {
  if (!hasDatabase()) return new NextResponse(null, { status: 204 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return new NextResponse(null, { status: 204 });

  let body: { type?: unknown; slug?: unknown };
  try {
    const raw = await req.text();
    if (raw.length > 500) return new NextResponse(null, { status: 204 });
    body = JSON.parse(raw);
  } catch {
    return new NextResponse(null, { status: 204 });
  }
  const type = typeof body.type === "string" ? body.type : "";
  const slug = typeof body.slug === "string" ? body.slug : "";
  if (!TYPES.has(type) || !/^[a-z0-9-]{1,80}$/.test(slug)) return new NextResponse(null, { status: 204 });

  try {
    await connectDB();
    const day = new Date().toISOString().slice(0, 10);
    await EventCounterModel.updateOne({ slug, type, day }, { $inc: { count: 1 } }, { upsert: true });
  } catch (err) {
    console.error("[events] could not count event:", err);
  }
  return new NextResponse(null, { status: 204 });
}
