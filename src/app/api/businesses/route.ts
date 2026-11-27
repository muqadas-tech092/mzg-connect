import { NextResponse } from "next/server";
import { listBusinesses } from "@/lib/repository";

export const runtime = "nodejs";

/** GET /api/businesses?q=cafe&category=restaurants-cafes */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  try {
    const data = await listBusinesses({
      q: searchParams.get("q") ?? undefined,
      category: searchParams.get("category") ?? undefined,
    });
    return NextResponse.json({ count: data.length, data });
  } catch {
    return NextResponse.json({ error: "Could not load businesses." }, { status: 500 });
  }
}
