import Image from "next/image";
import Link from "next/link";
import SplitText from "../SplitText";
import { CATEGORIES } from "@/data/businesses";
import { placeholderFor } from "@/lib/areas";
import { shopImage } from "@/lib/shop-images";
import { getT } from "@/lib/i18n-server";
import { localizeCategory } from "@/lib/i18n";
import { directionsUrl, whatsappUrl } from "@/lib/links";
import type { Business } from "@/lib/types";

const richness = (b: Business) => (b.services.length ? 2 : 0) + (b.address ? 2 : 0) + (b.whatsapp ? 1 : 0) + (b.mapUrl ? 1 : 0) + (b.cover ? 2 : 0) + (b.logo ? 1 : 0);

/** Editorial, alternating presentation of the three best-documented shops. Only real fields are shown. */
export default async function Featured({ businesses }: { businesses: Business[] }) {
  const { lang, t } = await getT();
  const picks = [...businesses].sort((a, b) => richness(b) - richness(a)).slice(0, 3);

  return (
    <section className="mz-feat" id="featured" data-badge={businesses.length} data-label={t("mz.menu.listed", { n: "" }).trim()}>
      <div className="mz-chap" style={{ margin: "0 calc(var(--pad) * -1)" }}>
        <span>{t("mz.feat.chap")}</span>
        <span>{t("mz.feat.note")}</span>
      </div>
      <SplitText as="h2" text={t("mz.feat.h1")} em={t("mz.feat.h2")} />

      {picks.map((b, i) => {
        const cat = CATEGORIES.find((c) => c.id === b.category);
        const lc = cat ? localizeCategory(cat, lang) : null;
        const wa = whatsappUrl(b.whatsapp);
        const dir = directionsUrl(b);
        const img = b.cover || shopImage(b.slug) || placeholderFor(i * 3 + 4);
        const cls = ["mz-biz", i % 2 === 1 ? "mz-flip mz-sm" : ""].join(" ");
        return (
          <article key={b.id} className={cls}>
            <div className="mz-ph mz-img-rv">
              <Image src={img} alt={b.cover ? b.name : ""} fill sizes="(min-width:900px) 55vw, 100vw" style={{ objectFit: "cover" }} />
              {!b.cover && <span className="mz-tag mz-mono">{t("mz.tag.placeholder")}</span>}
              {b.logo && (
                <span className="mz-logo"><Image src={b.logo} alt="" width={64} height={64} style={{ objectFit: "contain", width: "auto", height: "auto", maxHeight: "100%" }} /></span>
              )}
            </div>
            <div className="mz-info mz-rv">
              <p className="mz-mono mz-dim">{lc?.label}{b.address ? ` · ${b.address}` : ""}</p>
              <h3 className="mz-serif">{b.name}</h3>
              <p>{b.shortIntro}</p>
              {b.services.length > 0 && <p className="mz-mono" style={{ marginTop: 12 }}>{b.services.slice(0, 4).join(" · ")}</p>}
              <p className="mz-mono mz-status" style={{ marginTop: 16 }}><i />{t("mz.status.listed")}</p>
              <p className="mz-mono mz-dim" style={{ marginTop: 6 }}>{t("mz.reviews.none")}</p>
              <div className="mz-btnrow">
                <Link className={`mz-btn ${i === 0 ? "p" : ""}`} href={`/businesses/${b.slug}`}>{t("mz.open.story")}</Link>
                {wa ? <a className="mz-btn" href={wa} target="_blank" rel="noopener noreferrer">{t("mz.whatsapp")}</a> : dir ? <a className="mz-btn" href={dir} target="_blank" rel="noopener noreferrer">{t("mz.directions")}</a> : null}
              </div>
            </div>
          </article>
        );
      })}
      <p className="mz-mono" style={{ textAlign: "center" }}>
        <Link className="mz-btn" href="/businesses">{t("mz.all.shops", { n: businesses.length })}</Link>
      </p>
    </section>
  );
}
