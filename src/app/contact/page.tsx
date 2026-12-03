import type { Metadata } from "next";
import Link from "next/link";
import SplitText from "@/components/SplitText";
import { getT } from "@/lib/i18n-server";
import { whatsappUrl } from "@/lib/links";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact MZG CONNECT in Muzaffargarh to list your shop, correct details on a listing, or ask for a listing to be changed or removed.",
  alternates: { canonical: "/contact" },
};
export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const { t } = await getT();
  const wa = whatsappUrl(process.env.NEXT_PUBLIC_CONTACT_WHATSAPP);
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  const pretty = (n: string) => (n.startsWith("92") && n.length === 12 ? `+92 ${n.slice(2, 5)} ${n.slice(5)}` : `+${n}`);
  const waNum = (process.env.NEXT_PUBLIC_CONTACT_WHATSAPP ?? "").replace(/\D/g, "");
  return (
    <section className="mz-contact mz-on-ink mz-cream" style={{ background: "var(--ink)" }}>
      <div className="mz-contact-t">
        <p className="mz-mono mz-dim">{t("nav.contact")}</p>
        <SplitText as="h1" text={t("mz.contact.h1a")} em={t("mz.contact.h1b")} className="mz-catH" />
        <p className="mz-contact-lead">{t("mz.contact.body")}</p>
        {!wa && !email && <p className="mz-mono mz-dim" style={{ marginTop: 22 }}>{t("mz.contact.pending")}</p>}
      </div>
      <ul className="mz-contact-card">
        {wa && (
          <li><a href={wa} target="_blank" rel="noopener noreferrer"><span className="mz-mono">{t("footer.whatsapp")}</span><b dir="ltr">{waNum ? pretty(waNum) : t("footer.whatsapp")}</b><i>→</i></a></li>
        )}
        {email && (
          <li><a href={`mailto:${email}`}><span className="mz-mono">{t("mz.contact.email")}</span><b dir="ltr">{email}</b><i>→</i></a></li>
        )}
        <li><Link href="/list-your-business"><span className="mz-mono">{t("nav.list")}</span><b>{t("mz.lp.sub")}</b><i>→</i></Link></li>
      </ul>
    </section>
  );
}
