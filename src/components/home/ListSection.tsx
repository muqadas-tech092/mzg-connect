import Link from "next/link";
import SplitText from "../SplitText";
import { getT } from "@/lib/i18n-server";
import { whatsappUrl } from "@/lib/links";

export default async function ListSection() {
  const { t } = await getT();
  const wa = whatsappUrl(process.env.NEXT_PUBLIC_CONTACT_WHATSAPP);
  const steps = [t("mz.listsec.s1"), t("mz.listsec.s2"), t("mz.listsec.s3")];
  return (
    <section className="mz-on-ink mz-list" id="list" data-badge="Rs 0" data-label={t("mz.listsec.free")}>
      <div className="mz-chap" style={{ margin: "0 calc(var(--pad) * -1)" }}>
        <span>{t("mz.listsec.chap")}</span>
        <span>{t("mz.listsec.free")}</span>
      </div>
      <SplitText as="h2" text={t("mz.listsec.h1")} em={t("mz.listsec.h2")} />
      <div className="mz-steps">
        {steps.map((s, i) => (
          <div key={i} className="mz-rv">
            <div className="mz-n">{`0${i + 1}`}</div>
            <p style={{ marginTop: 12, fontSize: 17 }}>{s}</p>
          </div>
        ))}
      </div>
      <div className="mz-btnrow">
        <Link className="mz-btn p" href="/list-your-business">{t("mz.listsec.cta")}</Link>
        {wa && <a className="mz-btn" href={wa} target="_blank" rel="noopener noreferrer">{t("list.viaWhatsapp")}</a>}
      </div>
      <p className="mz-mono mz-dim" style={{ marginTop: 22 }}>{t("mz.listsec.reassure")}</p>
    </section>
  );
}
