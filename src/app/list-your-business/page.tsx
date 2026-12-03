import type { Metadata } from "next";
import ListingForm from "@/components/ListingForm";
import SplitText from "@/components/SplitText";
import { hasDatabase } from "@/lib/db";
import { getT } from "@/lib/i18n-server";

export const metadata: Metadata = {
  title: "List Your Business in Muzaffargarh for Free",
  description: "Request a free listing for your business on MZG CONNECT, the local business directory of Muzaffargarh.",
  alternates: { canonical: "/list-your-business" },
};
export const dynamic = "force-dynamic";

export default async function ListYourBusinessPage() {
  const { t } = await getT();
  const waDigits = process.env.NEXT_PUBLIC_CONTACT_WHATSAPP?.replace(/\D/g, "") || null;

  return (
    <>
      <section className="mz-page-hero mz-on-ink mz-cream" style={{ background: "var(--ink)", paddingBottom: 70 }}>
        <p className="mz-mono mz-dim">{t("mz.lp.kicker")}</p>
        <SplitText as="h1" text={t("mz.lp.h1")} em={t("mz.lp.h2")} />
        <p style={{ maxWidth: 520, marginTop: 22, color: "#c9c0ae", fontSize: 20 }}>{t("mz.lp.sub")}</p>
      </section>
      <div className="mz-wrap" style={{ paddingTop: 20 }}>
        <ListingForm online={hasDatabase()} waNumber={waDigits} />
      </div>
    </>
  );
}
