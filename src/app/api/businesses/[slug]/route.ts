import { NextResponse } from "next/server";
import { getBusinessBySlug } from "@/lib/repository";

export const runtime = "nodejs";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const business = await getBusinessBySlug(slug);
    if (!business) return NextResponse.json({ error: "Business not found." }, { status: 404 });
    return NextResponse.json({ data: business });
  } catch {
    return NextResponse.json({ error: "Could not load business." }, { status: 500 });
  }
}
