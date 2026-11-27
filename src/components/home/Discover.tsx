import Image from "next/image";
import Link from "next/link";
import SplitText from "../SplitText";
import { AREAS, inArea } from "@/lib/areas";
import { getT } from "@/lib/i18n-server";
import type { Business } from "@/lib/types";

export default async function Discover({ businesses }: { businesses: Business[] }) {
  const { t } = await getT();
  return (
    <section className="mz-disc" id="discover" data-badge={AREAS.length} data-label={t("mz.disc.areas")}>
      <div className="mz-chap" style={{ margin: "0 calc(var(--pad) * -1)" }}>
        <span>{t("mz.disc.chap")}</span>
        <span>{t("mz.disc.areas")}</span>
      </div>
      <SplitText as="h2" text={t("mz.disc.h1")} em={t("mz.disc.h2")} />
      <div className="mz-comp">
        <div className="mz-a mz-img-rv"><Image src="/images/bazaar/awning-street.jpg" alt="" fill sizes="(min-width:900px) 52vw, 100vw" style={{ objectFit: "cover" }} /></div>
        <p className="mz-cap mz-mono mz-rv mz-dim">{t("mz.disc.cap")}</p>
        <div className="mz-b mz-img-rv"><Image src="/images/bazaar/signs-lane.jpg" alt="" fill sizes="(min-width:900px) 26vw, 64vw" style={{ objectFit: "cover", objectPosition: "center 35%" }} /></div>
        <div className="mz-c mz-img-rv"><Image src="/images/bazaar/jewellers-signs.jpg" alt="" fill sizes="(min-width:900px) 36vw, 100vw" style={{ objectFit: "cover", objectPosition: "center 30%" }} /></div>
      </div>
      <div className="mz-rows">
        {AREAS.map((a, i) => {
          const n = businesses.filter((b) => inArea(b, a.id)).length;
          return (
            <Link key={a.id} className="mz-row mz-rv" href={`/businesses?area=${a.id}`}>
              <span className="mz-mono">{String.fromCharCode(65 + i)}</span>
              <span className="mz-big">{t(a.key)}</span>
              <span className="mz-mono mz-dim mz-hide-m">{a.noteKey ? t(a.noteKey) : ""}</span>
              <span className="mz-mono">
                {n > 0 ? t(n === 1 ? "mz.n.shop" : "mz.n.shops", { n }) : t("mz.area.adding")} <span className="mz-arr">→</span>
              </span>
            </Link>
          );
        })}
      </div>
      <p className="mz-mono mz-dim" style={{ marginTop: 20 }}>{t("mz.disc.note")}</p>
    </section>
  );
}
