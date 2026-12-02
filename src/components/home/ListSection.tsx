import SplitText from "../SplitText";
import ListBuilder from "./ListBuilder";
import { getT } from "@/lib/i18n-server";

const FLAGS = ["#EFE8DA", "#14110F", "#2F6B4F", "#B08A4B", "#EFE8DA", "#14110F", "#2F6B4F", "#B08A4B", "#EFE8DA", "#14110F", "#2F6B4F", "#B08A4B", "#EFE8DA", "#14110F", "#2F6B4F", "#B08A4B", "#EFE8DA", "#14110F"];

/** "List your shop": a festive, plain-language call to action with a live preview that shop owners can play with. */
export default async function ListSection() {
  const { t } = await getT();
  const digits = (process.env.NEXT_PUBLIC_CONTACT_WHATSAPP ?? "").replace(/\D/g, "");
  const ico = { width: 54, height: 54, viewBox: "0 0 48 48", fill: "none", stroke: "currentColor", strokeWidth: 2.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const steps = [
    // fill in the form: a sheet with lines and a pencil
    { title: t("mz.listsec.s1t"), svg: (<svg {...ico}><rect x="8" y="5" width="26" height="36" rx="2" /><path d="M14 15h14M14 22h14M14 29h8" /><path d="M30 38l11-11 4 4-11 11-5 1z" /></svg>) },
    // send logo and photos: a picture frame with a mountain and sun
    { title: t("mz.listsec.s2t"), svg: (<svg {...ico}><rect x="5" y="9" width="38" height="30" rx="2" /><circle cx="16" cy="19" r="3.5" /><path d="M6 36l11-10 8 7 7-8 11 11" /></svg>) },
    // we call to confirm: a phone handset with a tick
    { title: t("mz.listsec.s3t"), svg: (<svg {...ico}><path d="M10 6h8l3 9-5 3a24 24 0 0 0 12 12l3-5 9 3v8a4 4 0 0 1-4 4C21 40 8 27 6 10a4 4 0 0 1 4-4z" /><path d="M30 12l4 4 8-9" /></svg>) },
  ];
  const benefits = [t("mz.listsec.b1"), t("mz.listsec.b2"), t("mz.listsec.b3")];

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

      {/* three steps as icons only; the words stay available to screen readers and as hover titles */}
      <ol className="mz-icsteps">
        {steps.map((st, i) => (
          <li key={i} title={st.title}>
            <span className="mz-icsteps-ic" aria-hidden="true">{st.svg}</span>
            <span className="sr-only">{st.title}</span>
          </li>
        ))}
      </ol>

    </section>
  );
}
