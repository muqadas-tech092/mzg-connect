import BazaarScroll from "./BazaarScroll";
import SplitText from "../SplitText";
import { AREAS, inArea } from "@/lib/areas";
import { getT } from "@/lib/i18n-server";
import type { Business } from "@/lib/types";

export default async function Discover({ businesses }: { businesses: Business[] }) {
  const { lang, t } = await getT();
  // Only bazaars that really have listed shops are shown. With fewer than two the section would look unfinished, so it stays hidden.
  const live = AREAS.map((a) => ({ a, n: businesses.filter((b) => inArea(b, a.id)).length })).filter((x) => x.n > 0);
  if (live.length < 2) return null;
  return (
    <section className="mz-disc" id="discover" data-badge={live.length} data-label={t("mz.disc.areas")}>
      <div className="mz-chap" style={{ margin: "0 calc(var(--pad) * -1)" }}>
        <span>{t("mz.disc.chap")}</span>
        <span>{t("mz.disc.areas")}</span>
      </div>
      <SplitText as="h2" text={t("mz.disc.h1")} em={live.length >= 3 ? t("mz.disc.h2") : t("mz.disc.h2two")} />
      <BazaarScroll
        cta={t("mz.bs.view")}
        hint={t("mz.bs.hint")}
        split={lang !== "ur"}
        rows={live.map(({ a, n }, i) => ({
          id: a.id,
          letter: String.fromCharCode(65 + i),
          name: t(a.key),
          note: a.noteKey ? t(a.noteKey) : "",
          count: t(n === 1 ? "mz.n.shop" : "mz.n.shops", { n }),
          href: `/businesses?area=${a.id}`,
          image: a.image,
          pos: a.pos,
        }))}
      />
    </section>
  );
}
