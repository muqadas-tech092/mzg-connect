import type { Metadata } from "next";
import BusinessSearch from "@/components/BusinessSearch";
import { listBusinesses, usedCategories } from "@/lib/repository";

export const metadata: Metadata = {
  title: "Shops and Businesses in Muzaffargarh",
  description: "Search and browse local shops and businesses in Muzaffargarh. See photos, locations and contact details, and message a shop on WhatsApp.",
  alternates: { canonical: "/businesses" },
};
export const dynamic = "force-dynamic";

export default async function ExplorePage({ searchParams }: { searchParams: Promise<{ category?: string; q?: string; area?: string }> }) {
  const { category, q, area } = await searchParams;
  const businesses = await listBusinesses();
  const categories = usedCategories(businesses);
  const initial = categories.some((c) => c.id === category) ? category! : "all";
  const areas = ["main-bazar", "andron-bazar", "dubai-plaza"];

  return (
    <BusinessSearch
      businesses={businesses}
      categories={categories}
      initialCategory={initial}
      initialQuery={(q ?? "").slice(0, 100)}
      initialArea={areas.includes(area ?? "") ? area! : ""}
    />
  );
}
