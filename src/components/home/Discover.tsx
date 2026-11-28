import BazaarScroll from "./BazaarScroll";
import SplitText from "../SplitText";
import { AREAS, inArea } from "@/lib/areas";
import { getT } from "@/lib/i18n-server";
import type { Business } from "@/lib/types";

export default async function Discover({ businesses }: { businesses: Business[] }) {
  const { lang, t } = await getT();
  // All three bazaars are shown. A bazaar with listed shops links to its shops; one without says nothing about a count and invites a listing.
  const live = AREAS.map((a) => ({ a, n: businesses.filter((b) => inArea(b, a.id)).length }));
  return (
    <section className="mz-disc" id="discover" data-badge={live.length} data-label={t("mz.disc.areas")}>
      <div className="mz-chap" style={{ margin: "0 calc(var(--pad) * -1)" }}>
        <span>{t("mz.disc.chap")}</span>
        <span>{t("mz.disc.areas")}</span>
      </div>
      <SplitText as="h2" text={t("mz.disc.h1")} em={t("mz.disc.h2")} />
      <BazaarScroll
        cta={t("mz.bs.view")}
        hint={t("mz.bs.hint")}
        split={lang !== "ur"}
        rows={live.map(({ a, n }, i) => ({
          id: a.id,
          letter: String.fromCharCode(65 + i),
          name: t(a.key),
          note: a.noteKey ? t(a.noteKey) : "",
          count: n > 0 ? t(n === 1 ? "mz.n.shop" : "mz.n.shops", { n }) : "",
          href: n > 0 ? `/areas/${a.id}` : "/list-your-business",
          cta: n > 0 ? undefined : t("nav.list"),
          image: a.image,
          pos: a.pos,
        }))}
      />
    </section>
  );
}
