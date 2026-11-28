export type AssistLang = "en" | "rom" | "ur";

const L = (lang: AssistLang, en: string, rom: string, ur: string) => (lang === "ur" ? ur : lang === "rom" ? rom : en);

export function welcome(lang: AssistLang, businessName?: string): string {
  if (businessName) {
    return L(lang,
      `Interested in ${businessName}? I can tell you what the shop offers, where it is, or help you contact the owner on WhatsApp.`,
      `${businessName} mein dilchaspi hai? Main bata sakta hoon ke dukaan mein kya milta hai, kahan hai, aur WhatsApp par rabta kaise karein.`,
      `${businessName} میں دلچسپی ہے؟ میں بتا سکتا ہوں کہ دکان میں کیا ملتا ہے، کہاں ہے، اور واٹس ایپ پر رابطہ کیسے کریں۔`);
  }
  return L(lang,
    "Assalam-o-Alaikum! Welcome to MZG Connect. 👋\nWhat are you looking for in Muzaffargarh today?\nI can help you discover local shops, products and services.",
    "Assalam-o-Alaikum! MZG Connect mein khush amdeed. 👋\nAap aaj Muzaffargarh mein kya dhoond rahe hain?\nMain aap ko local dukaanein, products aur services dhoondne mein madad kar sakta hoon.",
    "السلام علیکم! MZG Connect میں خوش آمدید۔ 👋\nآج آپ مظفرگڑھ میں کیا تلاش کر رہے ہیں؟\nمیں آپ کو مقامی دکانیں، مصنوعات اور خدمات ڈھونڈنے میں مدد دے سکتا ہوں۔");
}


/** Window texts. They follow the language of the website (English or Urdu); replies follow the language the visitor types in. */
export const UI = {
  en: {
    title: "MZG Assistant",
    sub: "Find shops, products and services in Muzaffargarh",
    open: "Open MZG Assistant",
    close: "Close",
    placeholder: "Type here, in English, Roman Urdu or Urdu",
    send: "Send",
    typing: "MZG Assistant is typing",
    viewProfile: "View profile",
    whatsapp: "WhatsApp",
    shareLocation: "Share my location",
    locationAsk: "Only used for this search, never stored.",
    locationDenied: "Location was not shared. Tell me your area instead, for example Main Bazar.",
    error: "Sorry, something went wrong. Please try again in a moment.",
    rate: "You are sending messages very quickly. Please wait a minute.",
    away: "km away",
    start: ["Clothing shops", "Shoes", "Beauty salon", "Crockery", "Shops near me"],
    onShop: ["What do they offer?", "Opening hours", "Where is it?", "Contact on WhatsApp"],
  },
  ur: {
    title: "MZG اسسٹنٹ",
    sub: "مظفرگڑھ میں دکانیں، مصنوعات اور خدمات تلاش کریں",
    open: "MZG اسسٹنٹ کھولیں",
    close: "بند کریں",
    placeholder: "یہاں لکھیں: اردو، رومن اردو یا انگریزی",
    send: "بھیجیں",
    typing: "MZG اسسٹنٹ لکھ رہا ہے",
    viewProfile: "پروفائل دیکھیں",
    whatsapp: "واٹس ایپ",
    shareLocation: "میری لوکیشن شیئر کریں",
    locationAsk: "صرف اسی تلاش کے لیے، کبھی محفوظ نہیں ہوتی۔",
    locationDenied: "لوکیشن شیئر نہیں ہوئی۔ اپنا علاقہ بتا دیں، جیسے مین بازار۔",
    error: "معذرت، کچھ گڑبڑ ہو گئی۔ تھوڑی دیر بعد دوبارہ کوشش کریں۔",
    rate: "آپ بہت تیزی سے پیغام بھیج رہے ہیں۔ ایک منٹ رکیں۔",
    away: "کلومیٹر دور",
    start: ["کپڑوں کی دکانیں", "جوتے", "بیوٹی پارلر", "برتن", "میرے قریب دکانیں"],
    onShop: ["یہاں کیا ملتا ہے؟", "دکان کے اوقات", "یہ کہاں ہے؟", "واٹس ایپ پر رابطہ"],
  },
} as const;
