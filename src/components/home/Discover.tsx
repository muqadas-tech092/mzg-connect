import BazaarScroll from "./BazaarScroll";
import SplitText from "../SplitText";
import { AREAS, inArea } from "@/lib/areas";
import { getT } from "@/lib/i18n-server";
import type { Business } from "@/lib/types";

export default async function Discover({ businesses }: { businesses: Business[] }) {
  const { lang, t } = await getT();
  return (
    <section className="mz-disc" id="discover" data-badge={AREAS.length} data-label={t("mz.disc.areas")}>
      <div className="mz-chap" style={{ margin: "0 calc(var(--pad) * -1)" }}>
        <span>{t("mz.disc.chap")}</span>
        <span>{t("mz.disc.areas")}</span>
      </div>
      <SplitText as="h2" text={t("mz.disc.h1")} em={t("mz.disc.h2")} />
      <p className="mz-cap mz-mono mz-rv mz-dim" style={{ maxWidth: 420, marginTop: 10 }}>{t("mz.disc.cap")}</p>
      <BazaarScroll
        cta={t("mz.bs.view")}
        hint={t("mz.bs.hint")}
        split={lang !== "ur"}
        rows={AREAS.map((a, i) => {
          const n = businesses.filter((b) => inArea(b, a.id)).length;
          return {
            id: a.id,
            letter: String.fromCharCode(65 + i),
            name: t(a.key),
            note: a.noteKey ? t(a.noteKey) : "",
            count: n > 0 ? t(n === 1 ? "mz.n.shop" : "mz.n.shops", { n }) : t("mz.area.adding"),
            href: `/businesses?area=${a.id}`,
            image: a.image,
            pos: a.pos,
          };
        })}
      />
      <p className="mz-mono mz-dim" style={{ marginTop: 20 }}>{t("mz.disc.note")}</p>
    </section>
  );
}
