import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SplitText from "@/components/SplitText";
import { getT } from "@/lib/i18n-server";
import { listBusinesses, usedCategories } from "@/lib/repository";

export const metadata: Metadata = {
  title: "About MZG CONNECT, Muzaffargarh Business Directory",
  description: "About MZG CONNECT, the local business directory of Muzaffargarh, and how listings are meant to be verified.",
  alternates: { canonical: "/about" },
};
export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const { t } = await getT();
  const businesses = await listBusinesses();
  const cats = usedCategories(businesses).length;
  return (
    <>
      <section className="mz-hero" style={{ minHeight: "88svh" }}>
        <div className="mz-bg"><Image src="/images/bazaar/signs-lane.jpg" alt="" fill priority sizes="100vw" style={{ objectFit: "cover", objectPosition: "center 35%" }} /></div>
        <div><p className="mz-mono" style={{ opacity: 0.85 }}>{t("mz.about.kicker")}</p></div>
        <div><SplitText as="h1" text={t("mz.about.h1a")} em={t("mz.about.h1b")} emClassName="mz-em" /></div>
        <div className="mz-hero-bottom"><div className="mz-mark" aria-hidden="true" dir="ltr" style={{ fontSize: "clamp(70px,18vw,300px)" }}>MZG</div></div>
      </section>

      <div className="mz-chap"><span>01 · {t("mz.about.why")}</span><span /></div>
      <section className="mz-two">
        <p className="mz-serif" style={{ fontSize: "clamp(32px,4vw,60px)" }}>{t("mz.about.whyH")}</p>
        <div><p>{t("mz.about.whyP")}</p></div>
      </section>

      <div className="mz-chap mz-on-ink" style={{ background: "var(--ink)", color: "var(--paper)", borderColor: "var(--line-d)" }}><span>02 · {t("mz.about.num")}</span><span /></div>
      <section className="mz-on-ink" style={{ padding: "70px var(--pad)" }}>
        <div className="mz-steps mz-mono" style={{ margin: 0 }}>
          <div><div className="mz-n">{businesses.length}</div><p className="mz-dim" style={{ marginTop: 10 }}>{t("mz.about.n1")}</p></div>
          <div><div className="mz-n">0</div><p className="mz-dim" style={{ marginTop: 10 }}>{t("mz.about.n2")}</p></div>
          <div><div className="mz-n">{cats}</div><p className="mz-dim" style={{ marginTop: 10 }}>{t("mz.about.n3")}</p></div>
        </div>
        <p className="mz-mono mz-dim" style={{ marginTop: 22 }}>{t("mz.about.numNote")}</p>
      </section>

      <div className="mz-chap"><span>03 · {t("mz.about.how")}</span><span /></div>
      <section className="mz-wrap" style={{ paddingBlock: 60 }}>
        <div className="mz-rows" style={{ margin: 0 }}>
          {(["mz.about.v1", "mz.about.v2", "mz.about.v3"] as const).map((k, i) => (
            <div key={k} className="mz-row"><span className="mz-n">{`0${i + 1}`}</span><span className="mz-big">{t(k)}</span><span className="mz-hide-m" /><span /></div>
          ))}
        </div>
        <p className="mz-mono mz-dim" style={{ marginTop: 20 }}>{t("mz.about.howNote")}</p>
        <div className="mz-btnrow"><Link className="mz-btn p" href="/list-your-business">{t("nav.list")}</Link><Link className="mz-btn" href="/contact">{t("nav.contact")}</Link></div>
      </section>
    </>
  );
}
