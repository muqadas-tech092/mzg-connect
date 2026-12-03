import type { Metadata } from "next";
import SplitText from "@/components/SplitText";
import { getT } from "@/lib/i18n-server";
import { whatsappUrl } from "@/lib/links";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Privacy policy: what MZG CONNECT collects when you list a business in Muzaffargarh, why we keep it, and how you can have it corrected or removed.",
  alternates: { canonical: "/privacy" },
};
export const dynamic = "force-dynamic";

const EN: { h: string; p: string }[] = [
  { h: "What we collect", p: "Only what you type into the \"List your business\" form: business name, your name, category, WhatsApp number, and optionally phone, address, map link, description, services and social links. We do not ask for passwords, ID numbers or payment details." },
  { h: "Why", p: "To review your request and, if it is accepted, to publish a listing for your business. Your own name is for our review only and is not shown on the site. Your WhatsApp number is shown on the listing so customers can reach you." },
  { h: "Who sees it", p: "Requests are stored in our database and read only by the MZG CONNECT admin. We do not sell or share them, and there are no ads in listings." },
  { h: "Cookies", p: "One cookie remembers your language choice (English or Urdu). The site does not use advertising cookies." },
  { h: "Correct or remove a listing", p: "Message us on WhatsApp or use the Contact page and tell us which listing to change or remove. We will do it as soon as we can." },
];
const UR: { h: string; p: string }[] = [
  { h: "ہم کیا جمع کرتے ہیں", p: "صرف وہ جو آپ \"اپنا کاروبار درج کریں\" فارم میں لکھتے ہیں: کاروبار کا نام، آپ کا نام، زمرہ، واٹس ایپ نمبر، اور اختیاری طور پر فون، پتہ، نقشے کا لنک، تفصیل، خدمات اور سوشل لنکس۔ ہم پاس ورڈ، شناختی کارڈ نمبر یا ادائیگی کی معلومات نہیں مانگتے۔" },
  { h: "کیوں", p: "آپ کی درخواست دیکھنے کے لیے اور منظور ہونے پر آپ کے کاروبار کی فہرست شائع کرنے کے لیے۔ آپ کا ذاتی نام صرف ہمارے جائزے کے لیے ہے اور سائٹ پر نہیں دکھایا جاتا۔ آپ کا واٹس ایپ نمبر فہرست پر دکھایا جاتا ہے تاکہ گاہک آپ سے رابطہ کر سکیں۔" },
  { h: "کون دیکھتا ہے", p: "درخواستیں ہمارے ڈیٹابیس میں محفوظ ہوتی ہیں اور صرف MZG CONNECT کا ایڈمن انہیں دیکھتا ہے۔ ہم انہیں بیچتے یا کسی اور کو نہیں دیتے، اور فہرستوں میں کوئی اشتہار نہیں ہے۔" },
  { h: "کوکیز", p: "ایک کوکی آپ کی زبان کا انتخاب (انگریزی یا اردو) یاد رکھتی ہے۔ سائٹ اشتہاری کوکیز استعمال نہیں کرتی۔" },
  { h: "فہرست درست یا حذف کروانا", p: "ہمیں واٹس ایپ پر پیغام بھیجیں یا رابطہ صفحہ استعمال کریں اور بتائیں کون سی فہرست بدلنی یا ہٹانی ہے۔ ہم جلد از جلد کر دیں گے۔" },
];

export default async function PrivacyPage() {
  const { lang, t } = await getT();
  const items = lang === "ur" ? UR : EN;
  const wa = whatsappUrl(process.env.NEXT_PUBLIC_CONTACT_WHATSAPP);
  return (
    <section className="mz-on-ink mz-cream" style={{ background: "var(--ink)", minHeight: "88svh", padding: "150px var(--pad) 100px" }}>
      <p className="mz-mono mz-dim">{t("mz.f.privacy")}</p>
      <SplitText as="h1" text={lang === "ur" ? "آپ کی" : "Your details,"} em={lang === "ur" ? "معلومات۔" : "plainly."} className="mz-catH" />
      <div style={{ maxWidth: 720, marginTop: 40 }}>
        {items.map((x) => (
          <div key={x.h} style={{ borderTop: "1px solid var(--line-d)", padding: "22px 0" }}>
            <h2 className="mz-serif" style={{ fontSize: 30 }}>{x.h}</h2>
            <p style={{ color: "#c9c0ae", marginTop: 10, fontSize: 18, lineHeight: lang === "ur" ? 2.1 : 1.55 }}>{x.p}</p>
          </div>
        ))}
        {wa && <div className="mz-btnrow"><a className="mz-btn p" href={wa} target="_blank" rel="noopener noreferrer">{t("footer.whatsapp")}</a></div>}
      </div>
    </section>
  );
}
