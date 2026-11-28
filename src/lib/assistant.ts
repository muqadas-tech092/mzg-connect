import { CATEGORIES } from "@/data/businesses";
import { AREAS, inArea } from "@/lib/areas";
import { enquiryMessage, whatsappLink } from "@/lib/whatsapp";
import { welcome } from "@/lib/assistant-text";
import { shopImage } from "@/lib/shop-images";
import type { AssistLang } from "@/lib/assistant-text";
import type { Business, CategoryId } from "@/lib/types";

/**
 * MZG Assistant: understands English, Roman Urdu and Urdu, and answers ONLY from the business records it is given.
 * It never invents a shop, price, rating, opening time or product. When the records have nothing, it says so.
 */

export type { AssistLang } from "@/lib/assistant-text";

export interface AssistState {
  topic?: string;
  area?: string;
  awaiting?: "area";
}

export interface AssistCard {
  name: string;
  slug: string;
  category: string;
  address: string | null;
  logo: string | null;
  /** Cover photo, first gallery photo, or the illustrative shop photo. */
  image: string | null;
  /** True only when the record itself says the shop is verified. */
  verified: boolean;
  profileUrl: string;
  whatsappUrl: string | null;
  distanceKm?: number;
}

export interface AssistInput {
  message: string;
  state?: AssistState;
  /** Slug of the business profile the visitor is looking at, if any. */
  slug?: string;
  coords?: { lat: number; lng: number };
}

export interface AssistOutput {
  reply: string;
  cards: AssistCard[];
  suggestions: string[];
  state: AssistState;
  lang: AssistLang;
}

interface Topic {
  id: string;
  cat?: CategoryId;
  /** Only shops whose own text mentions one of the words count (used for narrow topics like "shoes"). */
  strict?: boolean;
  words: string[];
  label: Record<AssistLang, string>;
}

const TOPICS: Topic[] = [
  { id: "clothing", cat: "fashion-clothing", strict: true, words: ["clothes", "clothing", "cloth", "kapray", "kapre", "kapra", "kaprey", "kapde", "fabric", "fabrics", "suit", "suits", "eastern wear", "wear", "کپڑے", "کپڑا", "کپڑوں", "لباس", "ملبوسات", "سوٹ"], label: { en: "clothing shops", rom: "kapray ki dukaanein", ur: "کپڑوں کی دکانیں" } },
  { id: "shoes", cat: "fashion-clothing", strict: true, words: ["shoes", "shoe", "jute", "joota", "jooti", "footwear", "sandal", "sandals", "chappal", "chappals", "flats", "sneakers", "slip-ons", "جوتے", "جوتا", "جوتی", "چپل", "سینڈل"], label: { en: "shoe shops", rom: "jootay ki dukaanein", ur: "جوتوں کی دکانیں" } },
  { id: "crockery", cat: "home-lifestyle", words: ["crockery", "bartan", "bartaan", "plates", "plate", "tableware", "kitchen", "dinner", "برتن", "کراکری"], label: { en: "crockery shops", rom: "crockery / bartan ki dukaanein", ur: "برتنوں کی دکانیں" } },
  { id: "books", cat: "education", words: ["book", "books", "kitab", "kitaben", "kitabein", "stationery", "copy", "copies", "notebook", "school", "bag", "bags", "کتاب", "کتابیں", "اسٹیشنری", "کاپی", "بستہ"], label: { en: "book and stationery shops", rom: "kitaab aur stationery ki dukaanein", ur: "کتابوں اور اسٹیشنری کی دکانیں" } },
  { id: "salon", cat: "beauty-personal-care", words: ["salon", "saloon", "parlour", "parlor", "beauty", "makeup", "bridal", "facial", "hair", "haircut", "بیوٹی", "پارلر", "سیلون", "میک اپ"], label: { en: "beauty salons", rom: "beauty parlour", ur: "بیوٹی پارلر" } },
  { id: "drycleaning", cat: "professional-services", strict: true, words: ["dry cleaning", "dry clean", "dryclean", "dry cleaners", "laundry", "cleaner", "cleaners", "dhulai", "ڈرائی کلین", "ڈرائی کلینر", "دھلائی"], label: { en: "dry cleaners", rom: "dry cleaners", ur: "ڈرائی کلینرز" } },
  { id: "photo", cat: "professional-services", strict: true, words: ["photo", "photos", "photography", "photographer", "camera", "album", "albums", "frame", "frames", "studio", "pictures", "فوٹو", "فوٹوگرافی", "البم", "تصویر", "تصاویر", "کیمرہ"], label: { en: "photo studios", rom: "photo studio", ur: "فوٹو اسٹوڈیو" } },
  { id: "drinks", cat: "restaurants-cafes", words: ["drink", "drinks", "juice", "cold drink", "general store", "kiryana", "grocery", "snacks", "easypaisa", "restaurant", "restaurants", "cafe", "food", "khana", "ڈرنک", "جوس", "کریانہ", "کھانا", "ریسٹورنٹ", "ہوٹل"], label: { en: "food, drinks and general stores", rom: "khane peene aur general store", ur: "کھانے پینے اور جنرل اسٹور" } },
  { id: "health", cat: "healthcare", words: ["doctor", "clinic", "pharmacy", "medicine", "dawai", "dawa", "hospital", "dawakhana", "lab", "diagnostic", "ڈاکٹر", "کلینک", "دوا", "دوائی", "ہسپتال", "فارمیسی"], label: { en: "doctors and pharmacies", rom: "doctor aur dawakhane", ur: "ڈاکٹر اور دوا خانے" } },
  { id: "electronics", cat: "electronics", words: ["mobile", "mobiles", "phone", "phones", "laptop", "electronics", "electronic", "repair", "ac", "fridge", "tv", "charger", "موبائل", "فون", "لیپ ٹاپ", "الیکٹرانکس", "مرمت", "ٹی وی"], label: { en: "electronics shops and repairs", rom: "electronics aur repair", ur: "الیکٹرانکس اور مرمت" } },
];

const AREA_WORDS: Record<string, string[]> = {
  "main-bazar": ["main bazar", "main bazaar", "mainbazar", "main bazar", "مین بازار"],
  "andron-bazar": ["andron", "andron bazar", "اندرون"],
  "dubai-plaza": ["dubai plaza", "dubai", "دبئی"],
};

const NEAR_WORDS = ["near", "nearby", "nearest", "closest", "around me", "qareeb", "qarib", "nazdeek", "nazdik", "aas paas", "aaspaas", "قریب", "نزدیک", "آس پاس"];
const GREET_WORDS = ["hi", "hello", "hey", "salam", "salaam", "assalam", "assalamualaikum", "aoa", "السلام", "سلام", "ہیلو"];
const THANKS_WORDS = ["thanks", "thank", "shukria", "shukriya", "jazak", "شکریہ", "شکرِیہ"];
const LIST_WORDS = ["list my", "add my", "register my", "apni dukaan", "apni dukan", "apna business", "shamil", "اپنی دکان", "اپنا کاروبار", "شامل"];
const OFFER_WORDS = ["offer", "offers", "discount", "discounts", "sale", "deal", "deals", "promotion", "promotions", "چھوٹ", "آفر", "آفرز", "سیل", "رعایت", "ڈسکاؤنٹ"];
const SERVICE_WORDS = ["services", "service", "khidmat", "khidmaat", "khidmaten", "خدمات", "خدمت"];
const SERVICE_CATS: CategoryId[] = ["professional-services", "beauty-personal-care", "healthcare"];
const ANY_WORDS = ["any", "anywhere", "koi bhi", "kahin bhi", "all", "sab", "کوئی بھی", "سب"];

const ROMAN_MARKERS = ["mujhe", "chahiye", "chahiya", "batao", "bataiye", "kahan", "kahaan", "hai", "hain", "mein", "men", "ka", "ke", "ki", "kya", "dukaan", "dukaanein", "dukan", "qareeb", "karwani", "karwana", "kapray", "kapre", "aap", "kaise", "milta", "milti", "yeh", "ye", "is", "iska", "iski", "wahan", "dikhao", "dikha", "mere", "meri", "main", "hoon", "bartan", "jute", "jootay", "nazdeek", "shukria", "bhai", "acha", "theek"];

/** Lowercase, unify Arabic/Urdu letter variants, remove marks and punctuation. */
function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[ً-ٰٟ۔]/g, "")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[ۃة]/g, "ہ")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasWord(text: string, w: string): boolean {
  const n = norm(w);
  if (!n) return false;
  if (/[؀-ۿ]/.test(n)) return text.includes(n);
  return new RegExp(`(^|\\s)${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(\\s|$)`).test(text);
}

function anyWord(text: string, words: string[]): boolean {
  return words.some((w) => hasWord(text, w));
}

export function detectLang(message: string): AssistLang {
  if (/[؀-ۿ]/.test(message)) return "ur";
  const toks = norm(message).split(" ");
  const hits = toks.filter((t) => ROMAN_MARKERS.includes(t)).length;
  return hits >= 1 && toks.some((t) => ["mujhe", "chahiye", "batao", "kahan", "hai", "hain", "mein", "dukaan", "dukan", "kapray", "kya", "milta", "karwani", "qareeb", "bhai", "aap", "ka", "ki", "ke"].includes(t)) ? "rom" : "en";
}

const L = (lang: AssistLang, en: string, rom: string, ur: string) => (lang === "ur" ? ur : lang === "rom" ? rom : en);

function categoryLabel(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

function toCard(b: Business, lang: AssistLang, distanceKm?: number): AssistCard {
  return {
    name: b.name,
    slug: b.slug,
    category: categoryLabel(b.category),
    address: b.address ?? null,
    logo: b.logo ?? null,
    image: b.cover || b.gallery[0] || shopImage(b.slug) || null,
    verified: b.verified === true,
    profileUrl: `/businesses/${b.slug}`,
    whatsappUrl: whatsappLink(b.whatsapp, enquiryMessage(lang === "ur" ? "ur" : "en", b)),
    ...(distanceKm !== undefined ? { distanceKm: Math.round(distanceKm * 10) / 10 } : {}),
  };
}

function km(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

function haystack(b: Business): string {
  return norm([b.name, b.shortIntro, b.description, ...b.services].join(" "));
}

function search(topic: Topic, businesses: Business[]): Business[] {
  return businesses.filter((b) => {
    const textHit = anyWord(haystack(b), topic.words);
    if (topic.strict) return textHit && (!topic.cat || b.category === topic.cat);
    return (topic.cat !== undefined && b.category === topic.cat) || textHit;
  });
}

function detectTopic(text: string): Topic | undefined {
  // longer, more specific topics first so "dry cleaning" is not read as plain "clean"
  const order = ["shoes", "drycleaning", "photo", "salon", "crockery", "books", "health", "electronics", "drinks", "clothing"];
  for (const id of order) {
    const t = TOPICS.find((x) => x.id === id)!;
    if (anyWord(text, t.words)) return t;
  }
  return undefined;
}

function detectArea(text: string): string | undefined {
  return AREAS.map((a) => a.id).find((id) => anyWord(text, AREA_WORDS[id] ?? []));
}

function areaName(id: string, lang: AssistLang): string {
  const names: Record<string, [string, string]> = { "main-bazar": ["Main Bazar", "مین بازار"], "andron-bazar": ["Andron Bazar", "اندرون بازار"], "dubai-plaza": ["Dubai Plaza market", "دبئی پلازہ مارکیٹ"] };
  const n = names[id];
  return n ? (lang === "ur" ? n[1] : n[0]) : id;
}

/** Categories that really have shops, as quick suggestions. */
function liveSuggestions(businesses: Business[], lang: AssistLang): string[] {
  const out: string[] = [];
  for (const t of TOPICS) {
    if (search(t, businesses).length) out.push(lang === "ur" ? t.label.ur : lang === "rom" ? t.label.rom : t.label.en);
  }
  return out.slice(0, 4);
}

/** Answer about the single business the visitor is currently viewing. Uses that record only. */
function aboutBusiness(b: Business, text: string, lang: AssistLang): AssistOutput | null {
  const card = toCard(b, lang);
  const state: AssistState = {};
  const mk = (reply: string, extra: string[] = []): AssistOutput => ({ reply, cards: [card], suggestions: extra, state, lang });
  const sug = [
    L(lang, "What do they offer?", "Yahan kya milta hai?", "یہاں کیا ملتا ہے؟"),
    L(lang, "Opening hours", "Dukaan ka waqt", "دکان کے اوقات"),
    L(lang, "Where is it?", "Yeh kahan hai?", "یہ کہاں ہے؟"),
    L(lang, "Contact on WhatsApp", "WhatsApp par rabta", "واٹس ایپ پر رابطہ"),
  ];
  if (anyWord(text, ["hours", "timing", "timings", "time", "open", "opens", "close", "waqt", "khula", "khulti", "kab", "اوقات", "وقت", "کھلا", "کھلتی", "کب"])) {
    return mk(b.openingHours.length
      ? L(lang, `${b.name} opening hours: ${b.openingHours.map((h) => `${h.day} ${h.hours}`).join(", ")}.`, `${b.name} ka waqt: ${b.openingHours.map((h) => `${h.day} ${h.hours}`).join(", ")}.`, `${b.name} کے اوقات: ${b.openingHours.map((h) => `${h.day} ${h.hours}`).join("، ")}۔`)
      : L(lang, `${b.name}'s opening hours are not recorded yet. You can ask the shop on WhatsApp.`, `${b.name} ka waqt abhi darj nahi hai. Aap WhatsApp par dukaan se pooch sakte hain.`, `${b.name} کے اوقات ابھی درج نہیں ہیں۔ آپ واٹس ایپ پر دکان سے پوچھ سکتے ہیں۔`), sug);
  }
  if (anyWord(text, ["where", "address", "location", "directions", "kahan", "kidhar", "pata", "raasta", "rasta", "map", "پتہ", "کہاں", "راستہ", "لوکیشن"])) {
    return mk(b.address
      ? L(lang, `${b.name} is at: ${b.address}. The profile has a Directions button.`, `${b.name} yahan hai: ${b.address}. Profile par Directions ka button maujood hai.`, `${b.name} یہاں ہے: ${b.address}۔ پروفائل پر راستے کا بٹن موجود ہے۔`)
      : L(lang, `${b.name}'s full address is not recorded yet${b.mapUrl ? ", but the profile has a Google Maps link" : ""}.`, `${b.name} ka mukammal pata abhi darj nahi${b.mapUrl ? ", lekin profile par Google Maps ka link hai" : ""}.`, `${b.name} کا مکمل پتہ ابھی درج نہیں${b.mapUrl ? "، لیکن پروفائل پر گوگل میپس کا لنک ہے" : ""}۔`), sug);
  }
  if (anyWord(text, ["whatsapp", "contact", "number", "call", "phone", "reach", "rabta", "raabta", "baat", "رابطہ", "نمبر", "کال", "واٹس"])) {
    return mk(card.whatsappUrl
      ? L(lang, `You can message ${b.name} directly on WhatsApp using the button below. I have pre-filled a message for you.`, `Neeche ke button se aap ${b.name} ko seedha WhatsApp kar sakte hain. Maine aap ke liye message pehle se likh diya hai.`, `نیچے کے بٹن سے آپ ${b.name} کو سیدھا واٹس ایپ کر سکتے ہیں۔ میں نے آپ کے لیے پیغام پہلے سے لکھ دیا ہے۔`)
      : L(lang, `${b.name} has no WhatsApp number recorded yet.`, `${b.name} ka WhatsApp number abhi darj nahi.`, `${b.name} کا واٹس ایپ نمبر ابھی درج نہیں۔`), sug);
  }
  if (anyWord(text, ["price", "prices", "rate", "rates", "cost", "qeemat", "kimat", "kitne", "kitna", "قیمت", "ریٹ", "کتنے", "کتنا"])) {
    return mk(L(lang, `${b.name} has not listed prices on MZG Connect. Prices come from the shop itself, so the quickest way is to ask on WhatsApp.`, `${b.name} ne MZG Connect par qeematein nahi likhi hain. Qeemat dukaan khud batati hai, is liye sab se aasan tareeqa WhatsApp par poochna hai.`, `${b.name} نے MZG Connect پر قیمتیں نہیں لکھیں۔ قیمت دکان خود بتاتی ہے، اس لیے سب سے آسان طریقہ واٹس ایپ پر پوچھنا ہے۔`), sug);
  }
  if (anyWord(text, ["offer", "offers", "sell", "sells", "services", "service", "products", "product", "available", "milta", "milti", "kya", "items", "ملتا", "ملتی", "خدمات", "کیا", "دستیاب"])) {
    return mk(b.services.length
      ? L(lang, `${b.name} lists: ${b.services.join(", ")}. Open the profile and tap any line to ask about it on WhatsApp.`, `${b.name} ki list: ${b.services.join(", ")}. Profile kholein aur kisi bhi line par tap kar ke WhatsApp par poochein.`, `${b.name} کی فہرست: ${b.services.join("، ")}۔ پروفائل کھولیں اور کسی بھی لائن پر ٹیپ کر کے واٹس ایپ پر پوچھیں۔`)
      : L(lang, `${b.name} has not listed its products or services yet. ${b.shortIntro} You can ask the shop on WhatsApp what is available.`, `${b.name} ne abhi products ya services nahi likhi hain. ${b.shortIntro} Kya available hai, WhatsApp par dukaan se poochein.`, `${b.name} نے ابھی مصنوعات یا خدمات نہیں لکھیں۔ ${b.shortIntro} کیا دستیاب ہے، واٹس ایپ پر دکان سے پوچھیں۔`), sug);
  }
  return null;
}

export function answer(input: AssistInput, businesses: Business[]): AssistOutput {
  const raw = input.message.trim();
  const text = norm(raw);
  const lang = detectLang(raw);
  const prev = input.state ?? {};
  const live = liveSuggestions(businesses, lang);
  const out = (reply: string, cards: AssistCard[] = [], suggestions: string[] = live, state: AssistState = {}): AssistOutput => ({ reply, cards, suggestions, state, lang });

  if (!text) return out(welcome(lang));

  const topic = detectTopic(text);
  const area = detectArea(text);

  // the visitor is on a profile: questions about "this shop" use that record only
  if (input.slug && !topic) {
    const b = businesses.find((x) => x.slug === input.slug);
    if (b) {
      const a = aboutBusiness(b, text, lang);
      if (a) return a;
    }
  }

  if (anyWord(text, THANKS_WORDS)) return out(L(lang, "You are welcome! Tell me if you need anything else in Muzaffargarh.", "Koi baat nahi! Muzaffargarh mein kuch aur chahiye ho to bata dein.", "کوئی بات نہیں! مظفرگڑھ میں کچھ اور چاہیے ہو تو بتائیں۔"));
  if (anyWord(text, LIST_WORDS) && !topic) {
    return out(L(lang, "Listing your shop is free. Use the \"List your shop\" button at the top of the page, or send the details on WhatsApp.", "Apni dukaan lagana bilkul muft hai. Page ke upar \"List your shop\" ka button dabayein, ya WhatsApp par tafseel bhej dein.", "اپنی دکان لگانا بالکل مفت ہے۔ صفحے کے اوپر \"اپنی دکان شامل کریں\" کا بٹن دبائیں، یا واٹس ایپ پر تفصیل بھیج دیں۔"));
  }
  if (anyWord(text, GREET_WORDS) && !topic && !area) return out(welcome(lang));

  // special offers: only the shops themselves can post these, and none has yet
  if (anyWord(text, OFFER_WORDS) && !topic) {
    return out(L(lang, "No shop has posted a special offer on MZG Connect yet, so I will not make one up. You can ask any shop about discounts directly on WhatsApp.", "Abhi kisi dukaan ne MZG Connect par koi special offer nahi lagayi, is liye main koi offer nahi banata. Discount ke baare mein aap kisi bhi dukaan se seedha WhatsApp par pooch sakte hain.", "ابھی کسی دکان نے MZG Connect پر کوئی خصوصی آفر نہیں لگائی، اس لیے میں کوئی آفر نہیں بناتا۔ ڈسکاؤنٹ کے بارے میں آپ کسی بھی دکان سے سیدھا واٹس ایپ پر پوچھ سکتے ہیں۔"));
  }
  // local services (salons, cleaners, studios, clinics)
  if (anyWord(text, SERVICE_WORDS) && !topic && !detectArea(text)) {
    const pool = businesses.filter((b) => SERVICE_CATS.includes(b.category));
    if (!pool.length) return out(L(lang, "No local services are listed yet.", "Abhi koi local service listed nahi.", "ابھی کوئی مقامی خدمت درج نہیں۔"));
    return out(L(lang, `${pool.length} local services are listed in Muzaffargarh. Prices come from each shop, so ask on WhatsApp.`, `Muzaffargarh mein ${pool.length} local services listed hain. Qeemat dukaan khud batati hai, WhatsApp par poochein.`, `مظفرگڑھ میں ${pool.length} مقامی خدمات درج ہیں۔ قیمت دکان خود بتاتی ہے، واٹس ایپ پر پوچھیں۔`), pool.slice(0, 4).map((b) => toCard(b, lang)));
  }

  const wantsNear = anyWord(text, NEAR_WORDS);
  const picked = detectTopic(text) ?? (prev.topic ? TOPICS.find((t) => t.id === prev.topic) : undefined);
  const areaId = area ?? (prev.awaiting === "area" ? (anyWord(text, ANY_WORDS) ? undefined : prev.area) : undefined);
  const tLabel = picked ? L(lang, picked.label.en, picked.label.rom, picked.label.ur) : "";

  // "nearby"
  if (wantsNear && !areaId) {
    const pool = picked ? search(picked, businesses) : businesses;
    if (input.coords) {
      const withGeo = pool.filter((b) => typeof b.lat === "number" && typeof b.lng === "number");
      if (withGeo.length) {
        const sorted = withGeo
          .map((b) => ({ b, d: km(input.coords!, { lat: b.lat as number, lng: b.lng as number }) }))
          .sort((x, y) => x.d - y.d)
          .slice(0, 4);
        return out(L(lang, `Closest ${tLabel || "shops"} to you, from the saved locations:`, `Aap ke sab se qareeb ${tLabel || "dukaanein"}, mehfooz ki hui locations ke mutabiq:`, `آپ کے سب سے قریب ${tLabel || "دکانیں"}، محفوظ مقامات کے مطابق:`), sorted.map((x) => toCard(x.b, lang, x.d)), live, picked ? { topic: picked.id } : {});
      }
      return out(L(lang, "Exact locations are not saved for these shops yet, so I cannot sort by distance. Which area are you in?", "In dukaanon ki exact location abhi mehfooz nahi, is liye faasle se nahi dikha sakta. Aap kis area mein hain?", "ان دکانوں کی درست لوکیشن ابھی محفوظ نہیں، اس لیے فاصلے سے ترتیب نہیں دے سکتا۔ آپ کس علاقے میں ہیں؟"), [], AREAS.map((a) => areaName(a.id, lang)), { topic: picked?.id, awaiting: "area" });
    }
    return out(L(lang, "Which area are you near? You can also share your location with the button below, only if you want to.", "Aap kis area ke qareeb hain? Chahein to neeche ke button se apni location share kar sakte hain, sirf agar aap chahein.", "آپ کس علاقے کے قریب ہیں؟ چاہیں تو نیچے کے بٹن سے اپنی لوکیشن شیئر کر سکتے ہیں، صرف اگر آپ چاہیں۔"), [], AREAS.map((a) => areaName(a.id, lang)), { topic: picked?.id, awaiting: "area" });
  }

  if (picked || areaId) {
    let pool = picked ? search(picked, businesses) : businesses;
    let note = "";
    if (areaId) {
      const inside = pool.filter((b) => inArea(b, areaId));
      if (inside.length) pool = inside;
      else if (pool.length) note = L(lang, `No ${tLabel || "shop"} has ${areaName(areaId, lang)} in its address yet, so here is everything that is listed.`, `Abhi kisi ${tLabel || "dukaan"} ke pate mein ${areaName(areaId, lang)} nahi likha, is liye jo kuch listed hai wo dikha raha hoon.`, `ابھی کسی دکان کے پتے میں ${areaName(areaId, lang)} نہیں لکھا، اس لیے جو کچھ درج ہے وہ دکھا رہا ہوں۔`);
    }
    if (!pool.length) {
      return out(
        picked
          ? L(lang, `There are no ${tLabel} listed on MZG Connect yet. I will not guess. If you own one, listing is free.`, `Abhi MZG Connect par koi ${tLabel} listed nahi. Main andaza nahi lagata. Agar aap ki aisi dukaan hai to listing muft hai.`, `ابھی MZG Connect پر کوئی ${tLabel} درج نہیں۔ میں اندازہ نہیں لگاتا۔ اگر آپ کی ایسی دکان ہے تو اندراج مفت ہے۔`)
          : L(lang, "I could not find a shop for that yet.", "Is ke liye abhi koi dukaan nahi mili.", "اس کے لیے ابھی کوئی دکان نہیں ملی۔"),
        [], live);
    }
    const shown = pool.slice(0, 4);
    const head = picked
      ? L(lang, `${shown.length} listed ${tLabel} in Muzaffargarh.`, `Muzaffargarh mein ${shown.length} ${tLabel} listed hain.`, `مظفرگڑھ میں ${shown.length} ${tLabel} درج ہیں۔`)
      : L(lang, note ? "" : `Shops listed${areaId ? ` around ${areaName(areaId, lang)}` : ""}.`, note ? "" : `Listed dukaanein${areaId ? ` ${areaName(areaId, lang)} ke aas paas` : ""}.`, note ? "" : `درج دکانیں${areaId ? ` ${areaName(areaId, lang)} کے آس پاس` : ""}۔`);
    const tail = L(lang, " Prices and stock come from each shop, so ask on WhatsApp.", " Qeemat aur stock dukaan khud batati hai, WhatsApp par poochein.", " قیمت اور اسٹاک دکان خود بتاتی ہے، واٹس ایپ پر پوچھیں۔");
    return out([head, note, tail].map((x) => x.trim()).filter(Boolean).join(" "), shown.map((b) => toCard(b, lang)), live, picked ? { topic: picked.id } : {});
  }

  // a general "show me shops"
  if (anyWord(text, ["shops", "shop", "dukaan", "dukaanein", "dukan", "dukanein", "businesses", "business", "دکان", "دکانیں", "کاروبار"])) {
    const shown = businesses.slice(0, 4);
    return out(L(lang, `${businesses.length} shops are listed on MZG Connect. Here are a few. Tell me what you need to narrow it down.`, `MZG Connect par ${businesses.length} dukaanein listed hain. Ye kuch hain. Kya chahiye bata dein to main chhaant doon.`, `MZG Connect پر ${businesses.length} دکانیں درج ہیں۔ یہ کچھ ہیں۔ بتائیں کیا چاہیے تو میں چھانٹ دوں۔`), shown.map((b) => toCard(b, lang)));
  }

  // nothing recognised
  return out(
    L(lang, "I did not quite get that. Tell me what you are looking for, for example \"clothing shops\", \"shoes\" or \"salon\".", "Main samajh nahi paya. Bata dein kya dhoond rahe hain, jaise \"kapray ki dukaan\", \"jute\" ya \"parlour\".", "میں سمجھ نہیں پایا۔ بتائیں آپ کیا تلاش کر رہے ہیں، جیسے \"کپڑوں کی دکان\"، \"جوتے\" یا \"پارلر\"۔"),
    [], live);
}
