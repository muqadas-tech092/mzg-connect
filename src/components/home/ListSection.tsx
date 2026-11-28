import SplitText from "../SplitText";
import ListBuilder from "./ListBuilder";
import { getT } from "@/lib/i18n-server";

const FLAGS = ["#EFE8DA", "#14110F", "#2F6B4F", "#B08A4B", "#EFE8DA", "#14110F", "#2F6B4F", "#B08A4B", "#EFE8DA", "#14110F", "#2F6B4F", "#B08A4B", "#EFE8DA", "#14110F", "#2F6B4F", "#B08A4B", "#EFE8DA", "#14110F"];

/** "List your shop": a festive, plain-language call to action with a live preview that shop owners can play with. */
export default async function ListSection() {
  const { t } = await getT();
  const digits = (process.env.NEXT_PUBLIC_CONTACT_WHATSAPP ?? "").replace(/\D/g, "");
  const benefits = [t("mz.listsec.b1"), t("mz.listsec.b2"), t("mz.listsec.b3")];
  const steps = [
    { icon: "✎", title: t("mz.listsec.s1t"), body: t("mz.listsec.s1") },
    { icon: "▣", title: t("mz.listsec.s2t"), body: t("mz.listsec.s2") },
    { icon: "✓", title: t("mz.listsec.s3t"), body: t("mz.listsec.s3") },
  ];
  const ribbon = [t("mz.listsec.r1"), t("mz.listsec.r2"), t("mz.listsec.r3"), t("mz.listsec.r4")];

  return (
    <section className="mz-list mz-list-fest" id="list" data-badge="Rs 0" data-label={t("mz.listsec.free")}>
      <div className="mz-bunt" aria-hidden="true">
        {FLAGS.map((c, i) => <i key={i} style={{ ["--c" as string]: c, animationDelay: `${(i % 6) * 0.25}s` }} />)}
      </div>

      <div className="mz-chap" style={{ margin: "0 calc(var(--pad) * -1)", borderColor: "rgba(20,17,15,.25)" }}>
        <span>{t("mz.listsec.chap")}</span>
        <span>{t("mz.listsec.free")}</span>
      </div>

      <SplitText as="h2" text={t("mz.listsec.h1")} em={t("mz.listsec.h2")} emClassName="mz-list-em" />
      <p className="mz-list-lead">{t("mz.listsec.lead")}</p>
      <ul className="mz-list-pills">
        {benefits.map((b) => (
          <li key={b} className="mz-rv"><i aria-hidden="true">✓</i>{b}</li>
        ))}
      </ul>

      <ListBuilder waNumber={digits || null} />

      <ol className="mz-list-steps">
        {steps.map((s, i) => (
          <li key={i} className="mz-rv">
            <span className="mz-list-ic" aria-hidden="true">{s.icon}</span>
            <span className="mz-mono mz-list-sn">{`0${i + 1}`}</span>
            <h3 className="mz-serif">{s.title}</h3>
            <p>{s.body}</p>
          </li>
        ))}
      </ol>

      <div className="mz-ribbon" aria-hidden="true">
        <div className="mz-ribbon-track">
          {[0, 1].flatMap((c) => ribbon.map((r, i) => <span key={`${c}${i}`} className="mz-serif">{r}<b>✦</b></span>))}
        </div>
      </div>
    </section>
  );
}
