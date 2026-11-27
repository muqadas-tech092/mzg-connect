import { NextResponse } from "next/server";
import { connectDB, hasDatabase } from "@/lib/db";
import { getLang } from "@/lib/i18n-server";
import { validateListing } from "@/lib/listing";
import { ListingRequestModel } from "@/lib/models/ListingRequest";

export const runtime = "nodejs";

// Best-effort, per-instance rate limit: 5 requests per IP per 10 minutes.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 5;
}

/** POST /api/listings  — stores a pending listing request. */
export async function POST(req: Request) {
  if (!hasDatabase()) return NextResponse.json({ error: "closed" }, { status: 503 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return NextResponse.json({ error: "rate" }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 20_000) return NextResponse.json({ error: "tooLong" }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "server" }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field. Pretend success so bots move on.
  if (typeof body.company === "string" && body.company.trim() !== "") return NextResponse.json({ ok: true });

  const result = validateListing(body);
  if (!result.ok) return NextResponse.json({ error: result.error, field: result.field }, { status: 422 });

  try {
    await connectDB();
    await ListingRequestModel.create({ ...result.data, lang: await getLang(), status: "pending" });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("[listings] could not save request:", err);
    return NextResponse.json({ error: "server" }, { status: 500 });
  }
}
