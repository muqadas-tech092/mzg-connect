import { getT } from "@/lib/i18n-server";

/** The tilted, scrolling band that closes the home page, between the bazaar animation and the footer. */
export default async function ListRibbon() {
  const { t } = await getT();
  const ribbon = [t("mz.listsec.r1"), t("mz.listsec.r2"), t("mz.listsec.r3"), t("mz.listsec.r4")];
  return (
    <div className="mz-ribbon-wrap" aria-hidden="true">
      <div className="mz-ribbon">
        <div className="mz-ribbon-track">
          {[0, 1].flatMap((c) => ribbon.map((r, i) => <span key={`${c}${i}`} className="mz-serif">{r}<b>✦</b></span>))}
        </div>
      </div>
    </div>
  );
}
