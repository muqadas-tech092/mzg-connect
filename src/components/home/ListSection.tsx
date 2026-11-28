import Link from "next/link";
import SplitText from "../SplitText";
import { getT } from "@/lib/i18n-server";
import { whatsappUrl } from "@/lib/links";

/** "List your shop" call to action, written in plain words for shop owners: WhatsApp first, form second. */
export default async function ListSection() {
  const { t } = await getT();
  const wa = whatsappUrl(process.env.NEXT_PUBLIC_CONTACT_WHATSAPP, t("mz.listsec.waMsg"));
  const benefits = [t("mz.listsec.b1"), t("mz.listsec.b2"), t("mz.listsec.b3")];
  const steps = [
    { icon: "✎", title: t("mz.listsec.s1t"), body: t("mz.listsec.s1") },
    { icon: "▣", title: t("mz.listsec.s2t"), body: t("mz.listsec.s2") },
    { icon: "✓", title: t("mz.listsec.s3t"), body: t("mz.listsec.s3") },
  ];
  return (
    <section className="mz-on-ink mz-list" id="list" data-badge="Rs 0" data-label={t("mz.listsec.free")}>
      <div className="mz-chap" style={{ margin: "0 calc(var(--pad) * -1)" }}>
        <span>{t("mz.listsec.chap")}</span>
        <span>{t("mz.listsec.free")}</span>
      </div>

      <div className="mz-list-top">
        <div>
          <SplitText as="h2" text={t("mz.listsec.h1")} em={t("mz.listsec.h2")} />
          <p className="mz-list-lead">{t("mz.listsec.lead")}</p>
          <ul className="mz-list-perks">
            {benefits.map((b) => (
              <li key={b} className="mz-rv"><i aria-hidden="true">✓</i>{b}</li>
            ))}
          </ul>
          <div className="mz-btnrow">
            {wa && <a className="mz-btn p mz-list-wa" href={wa} target="_blank" rel="noopener noreferrer">{t("mz.listsec.wa")}</a>}
            <Link className={`mz-btn${wa ? "" : " p"}`} href="/list-your-business">{t("mz.listsec.cta")}</Link>
          </div>
          <p className="mz-mono mz-dim" style={{ marginTop: 20 }}>{t("mz.listsec.reassure")}</p>
        </div>

        <figure className="mz-list-demo" aria-label={t("mz.listsec.exLabel")}>
          <figcaption className="mz-mono">{t("mz.listsec.exLabel")}</figcaption>
          <div className="mz-list-card">
            <div className="mz-list-card-logo" aria-hidden="true"><span>{t("mz.listsec.exLogo")}</span></div>
            <div className="mz-list-card-name mz-serif">{t("mz.listsec.exName")}</div>
            <div className="mz-mono mz-list-card-meta">{t("mz.listsec.exMeta")}</div>
            <div className="mz-list-card-btns" aria-hidden="true">
              <span className="mz-list-fake p">{t("mz.listsec.exWa")}</span>
              <span className="mz-list-fake">{t("mz.listsec.exMap")}</span>
            </div>
          </div>
        </figure>
      </div>

      <ol className="mz-list-steps">
        {steps.map((s, i) => (
          <li key={i} className="mz-rv">
            <span className="mz-list-ic" aria-hidden="true">{s.icon}</span>
            <span className="mz-mono mz-dim">{`0${i + 1}`}</span>
            <h3 className="mz-serif">{s.title}</h3>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
