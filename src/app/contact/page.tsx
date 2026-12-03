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
  return (
    <section className="mz-on-ink mz-cream" style={{ background: "var(--ink)", minHeight: "88svh", padding: "150px var(--pad) 100px" }}>
      <p className="mz-mono mz-dim">{t("nav.contact")}</p>
      <SplitText as="h1" text={t("mz.contact.h1a")} em={t("mz.contact.h1b")} className="mz-catH" />
      <p style={{ maxWidth: 520, color: "#c9c0ae", fontSize: 20 }}>{t("mz.contact.body")}</p>
      <div className="mz-btnrow">
        {wa && <a className="mz-btn p" href={wa} target="_blank" rel="noopener noreferrer">{t("footer.whatsapp")}</a>}
        {email && <a className="mz-btn" href={`mailto:${email}`}>{t("mz.contact.email")} · {email}</a>}
        <Link className="mz-btn" href="/list-your-business">{t("nav.list")}</Link>
      </div>
      {!wa && !email && <p className="mz-mono mz-dim" style={{ marginTop: 22 }}>{t("mz.contact.pending")}</p>}
    </section>
  );
}
