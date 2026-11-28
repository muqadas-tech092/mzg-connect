import { absUrl } from "@/lib/site";
import type { Lang } from "@/lib/i18n";
import type { Business, CategoryId } from "@/lib/types";

export type EnquiryKind = "general" | "price" | "order" | "book";

/** How customers usually ask each kind of business. Education and home shops sell goods, so they use "price". */
export function enquiryKindFor(category: CategoryId): EnquiryKind {
  if (category === "beauty-personal-care" || category === "healthcare") return "book";
  if (category === "restaurants-cafes") return "order";
  return "price";
}

/** Pre-filled WhatsApp text: business name, the product or service asked about, and the MZG Connect profile link. */
export function enquiryMessage(lang: Lang, b: Pick<Business, "name" | "slug" | "category">, item?: string): string {
  const url = absUrl(`/businesses/${b.slug}`);
  const kind: EnquiryKind = item ? enquiryKindFor(b.category) : "general";
  if (lang === "ur") {
    const head = `السلام علیکم! میں نے ${b.name} کو MZG Connect پر دیکھا۔`;
    const body =
      kind === "general" ? "میں آپ کی دکان کے بارے میں مزید جاننا چاہتا ہوں۔"
      : kind === "order" ? `میں ${item} آرڈر کرنا چاہتا ہوں۔ براہِ کرم قیمت اور دستیابی بتا دیں۔`
      : kind === "book" ? `میں ${item} کے لیے وقت لینا چاہتا ہوں۔ براہِ کرم قیمت اور دستیاب وقت بتا دیں۔`
      : `مجھے ${item} میں دلچسپی ہے۔ براہِ کرم قیمت اور دستیابی بتا دیں۔`;
    return `${head}\n${body}\n${url}`;
  }
  const head = `Assalam-o-Alaikum! I found ${b.name} on MZG Connect.`;
  const body =
    kind === "general" ? "I would like to know more about your shop."
    : kind === "order" ? `I would like to order ${item}. Could you please share the price and availability?`
    : kind === "book" ? `I would like to book ${item}. Could you please share the price and available times?`
    : `I am interested in ${item}. Could you please share its price and availability?`;
  return `${head}\n${body}\n${url}`;
}

/** wa.me link for a business using the number stored in the database (digits only, with country code). */
export function whatsappLink(number: string | null | undefined, text: string): string | null {
  const digits = number?.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : null;
}
