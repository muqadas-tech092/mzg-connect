import Image from "next/image";
import Link from "next/link";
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
      <ul className="mz-bz">
        {live.map(({ a, n }, i) => (
          <li key={a.id}>
            <Link href={n > 0 ? `/areas/${a.id}` : "/list-your-business"}>
              <span className="mz-bz-ph">
                <Image src={a.image} alt="" fill sizes="(min-width:900px) 30vw, 100vw" style={{ objectFit: "cover", objectPosition: a.pos ?? "center" }} />
              </span>
              <span className="mz-bz-body">
                <span className="mz-bz-k">{String.fromCharCode(65 + i)}{a.noteKey ? ` · ${t(a.noteKey)}` : ""}</span>
                <b>{t(a.key)}</b>
                <span className="mz-bz-f">
                  <i>{n > 0 ? t(n === 1 ? "mz.n.shop" : "mz.n.shops", { n }) : ""}</i>
                  <em>{n > 0 ? t("mz.bs.view") : t("nav.list")} →</em>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
