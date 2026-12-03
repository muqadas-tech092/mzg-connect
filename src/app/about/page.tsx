import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import SplitText from "@/components/SplitText";
import { getT } from "@/lib/i18n-server";
import { listBusinesses, usedCategories } from "@/lib/repository";

export const metadata: Metadata = {
  title: "About MZG CONNECT, Muzaffargarh Business Directory",
  description: "About MZG CONNECT, the free local business directory of Muzaffargarh: why it exists, what it does and the principles behind every listing.",
  alternates: { canonical: "/about" },
};
export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const { t } = await getT();
  const businesses = await listBusinesses();
  const cats = usedCategories(businesses).length;
  const pillars = [["mz.ab.p1h", "mz.ab.p1p"], ["mz.ab.p2h", "mz.ab.p2p"], ["mz.ab.p3h", "mz.ab.p3p"]] as const;
  const rules = ["mz.ab.r1", "mz.ab.r2", "mz.ab.r3", "mz.ab.r4"] as const;
  return (
    <>
      <section className="mz-ahero mz-on-ink mz-band">
        <div className="mz-ahero-t">
          <p className="mz-mono">{t("mz.about.kicker")}</p>
          <SplitText as="h1" text={t("mz.about.h1a")} em={t("mz.about.h1b")} emClassName="mz-em" />
          <p className="mz-band-lead">{t("mz.ab.lead")}</p>
        </div>
        <figure className="mz-ahero-ph">
          <Image src="/images/bazaar/signs-lane.jpg" alt="" fill priority sizes="(min-width:900px) 40vw, 100vw" style={{ objectFit: "cover", objectPosition: "center 35%" }} />
        </figure>
      </section>

      <section className="mz-ab">
        <p className="mz-mono mz-ab-k">01 · {t("mz.ab.s1")}</p>
        <div className="mz-ab-two">
          <h2 className="mz-serif mz-rv">{t("mz.ab.s1h")}</h2>
          <div className="mz-rv"><p>{t("mz.ab.s1p1")}</p><p>{t("mz.ab.s1p2")}</p></div>
        </div>
      </section>

      <section className="mz-ab mz-ab-dark mz-on-ink">
        <p className="mz-mono mz-ab-k">02 · {t("mz.ab.s2")}</p>
        <div className="mz-ab-pil">
          {pillars.map(([h, p], i) => (
            <article key={h} className="mz-rv" style={{ transitionDelay: `${i * 90}ms` }}>
              <span className="mz-n">{`0${i + 1}`}</span>
              <h3 className="mz-serif">{t(h)}</h3>
              <p>{t(p)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mz-ab">
        <p className="mz-mono mz-ab-k">03 · {t("mz.ab.s3")}</p>
        <ul className="mz-ab-rules">
          {rules.map((k, i) => (
            <li key={k} className="mz-rv" style={{ transitionDelay: `${i * 70}ms` }}><span className="mz-mono">{`0${i + 1}`}</span><b>{t(k)}</b></li>
          ))}
        </ul>
      </section>

      <section className="mz-ab mz-ab-dark mz-on-ink">
        <p className="mz-mono mz-ab-k">04 · {t("mz.about.how")}</p>
        <div className="mz-ab-steps">
          {(["mz.about.v1", "mz.about.v2", "mz.about.v3"] as const).map((k, i) => (
            <div key={k} className="mz-rv" style={{ transitionDelay: `${i * 90}ms` }}><span className="mz-n">{`0${i + 1}`}</span><b className="mz-serif">{t(k)}</b></div>
          ))}
        </div>
        <p className="mz-mono mz-dim mz-ab-note">{t("mz.about.howNote")}</p>
        <div className="mz-ab-nums mz-mono">
          <div><i>{businesses.length}</i><span>{t("mz.about.n1")}</span></div>
          <div><i>{cats}</i><span>{t("mz.about.n3")}</span></div>
        </div>
      </section>

      <section className="mz-ab">
        <p className="mz-mono mz-ab-k">05 · {t("mz.ab.s4")}</p>
        <div className="mz-ab-cards">
          <div className="mz-rv"><h3 className="mz-serif">{t("mz.ab.c1h")}</h3><p>{t("mz.ab.c1p")}</p><Link className="mz-btn p" href="/businesses">{t("mz.ab.c1b")}</Link></div>
          <div className="mz-rv"><h3 className="mz-serif">{t("mz.ab.c2h")}</h3><p>{t("mz.ab.c2p")}</p><Link className="mz-btn p" href="/list-your-business">{t("mz.ab.c2b")}</Link></div>
        </div>
        <p className="mz-ab-end"><span className="mz-serif">{t("mz.ab.end")}</span> <Link className="mz-btn" href="/contact">{t("nav.contact")}</Link></p>
      </section>
    </>
  );
}
