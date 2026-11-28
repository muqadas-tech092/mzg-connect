export type AssistLang = "en" | "rom" | "ur";

const L = (lang: AssistLang, en: string, rom: string, ur: string) => (lang === "ur" ? ur : lang === "rom" ? rom : en);

export function welcome(lang: AssistLang, businessName?: string): string {
  if (businessName) {
    return L(lang,
      `Interested in ${businessName}? I can tell you what the shop offers, where it is, or help you contact the owner on WhatsApp.`,
      `${businessName} mein dilchaspi hai? Main bata sakta hoon ke dukaan mein kya milta hai, kahan hai, aur WhatsApp par rabta kaise karein.`,
      `${businessName} میں دلچسپی ہے؟ میں بتا سکتا ہوں کہ دکان میں کیا ملتا ہے، کہاں ہے، اور واٹس ایپ پر رابطہ کیسے کریں۔`);
  }
  const mixed = "Assalam-o-Alaikum! 👋\nWelcome to MZG Connect.\nMuzaffargarh mein aap kya dhoond rahe hain? Main aapko local shops, restaurants aur services discover karne mein help kar sakta hoon.";
  return L(lang, mixed, mixed,
    "السلام علیکم! 👋\nMZG Connect میں خوش آمدید۔\nمظفرگڑھ میں آپ کیا ڈھونڈ رہے ہیں؟ میں آپ کو مقامی دکانیں، ریسٹورنٹس اور خدمات تلاش کرنے میں مدد دے سکتا ہوں۔");
}

/** The six quick-action cards on the welcome screen. `q` is what gets sent to the assistant when the card is tapped. */
export type QuickId = "shops" | "restaurants" | "services" | "nearby" | "offers" | "ask";

/** Window texts. `en` and `ur` follow the chat's own language switch; replies follow the language the visitor types in. */
export const UI = {
  en: {
    title: "MZG Assistant",
    tag: "Muzaffargarh ko explore karna hai? Ask MZG!",
    online: "Online",
    tooltip: "Ask MZG Assistant",
    open: "Open MZG Assistant",
    close: "Close",
    minimize: "Minimize",
    restore: "Open the chat again",
    placeholder: "Ask something in Urdu or English...",
    send: "Send",
    langBtn: "اردو",
    langLabel: "Switch the assistant to Urdu",
    typing: "MZG Assistant is typing",
    viewProfile: "View profile",
    whatsapp: "WhatsApp",
    verified: "Verified",
    shareLocation: "Share my location",
    locationAsk: "Only used for this search, never stored.",
    locationDenied: "Location was not shared. Tell me your area instead, for example Main Bazar.",
    error: "Sorry, something went wrong. Please try again in a moment.",
    rate: "You are sending messages very quickly. Please wait a minute.",
    away: "km away",
    askPrompt: "Of course. Type your question below, in Urdu, Roman Urdu or English: a shop, a product or a service you need.",
    onShop: ["What do they offer?", "Opening hours", "Where is it?", "Contact on WhatsApp"],
    quick: [
      { id: "shops", label: "Find Shops", q: "Find shops" },
      { id: "restaurants", label: "Restaurants", q: "Restaurants" },
      { id: "services", label: "Local Services", q: "Local services" },
      { id: "nearby", label: "Nearby Places", q: "Shops near me" },
      { id: "offers", label: "Special Offers", q: "Special offers" },
      { id: "ask", label: "Ask Anything", q: "" },
    ] as { id: QuickId; label: string; q: string }[],
  },
  ur: {
    title: "MZG اسسٹنٹ",
    tag: "مظفرگڑھ کو دریافت کرنا ہے؟ MZG سے پوچھیں!",
    online: "آن لائن",
    tooltip: "MZG اسسٹنٹ سے پوچھیں",
    open: "MZG اسسٹنٹ کھولیں",
    close: "بند کریں",
    minimize: "چھوٹا کریں",
    restore: "چیٹ دوبارہ کھولیں",
    placeholder: "اردو یا انگریزی میں کچھ پوچھیں...",
    send: "بھیجیں",
    langBtn: "EN",
    langLabel: "اسسٹنٹ کو انگریزی میں کریں",
    typing: "MZG اسسٹنٹ لکھ رہا ہے",
    viewProfile: "پروفائل دیکھیں",
    whatsapp: "واٹس ایپ",
    verified: "تصدیق شدہ",
    shareLocation: "میری لوکیشن شیئر کریں",
    locationAsk: "صرف اسی تلاش کے لیے، کبھی محفوظ نہیں ہوتی۔",
    locationDenied: "لوکیشن شیئر نہیں ہوئی۔ اپنا علاقہ بتا دیں، جیسے مین بازار۔",
    error: "معذرت، کچھ گڑبڑ ہو گئی۔ تھوڑی دیر بعد دوبارہ کوشش کریں۔",
    rate: "آپ بہت تیزی سے پیغام بھیج رہے ہیں۔ ایک منٹ رکیں۔",
    away: "کلومیٹر دور",
    askPrompt: "ضرور۔ اپنا سوال نیچے لکھیں، اردو، رومن اردو یا انگریزی میں: کوئی دکان، چیز یا خدمت جو آپ کو چاہیے۔",
    onShop: ["یہاں کیا ملتا ہے؟", "دکان کے اوقات", "یہ کہاں ہے؟", "واٹس ایپ پر رابطہ"],
    quick: [
      { id: "shops", label: "دکانیں تلاش کریں", q: "دکانیں" },
      { id: "restaurants", label: "ریسٹورنٹس", q: "ریسٹورنٹ" },
      { id: "services", label: "مقامی خدمات", q: "خدمات" },
      { id: "nearby", label: "قریبی مقامات", q: "میرے قریب دکانیں" },
      { id: "offers", label: "خصوصی آفرز", q: "آفرز" },
      { id: "ask", label: "کچھ بھی پوچھیں", q: "" },
    ] as { id: QuickId; label: string; q: string }[],
  },
} as const;
