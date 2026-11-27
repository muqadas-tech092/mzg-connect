import Link from "next/link";
import SplitText from "../SplitText";
import { CITY_CENTER } from "@/lib/areas";
import { getT } from "@/lib/i18n-server";
import { directionsUrl } from "@/lib/links";
import type { Business } from "@/lib/types";

/** OpenStreetMap embed (free, no key) centred on Main Bazar; one marker for the centre only. */
export function osmEmbedUrl(lat: number, lng: number, d = 0.006) {
  const bbox = [lng - d, lat - d * 0.6, lng + d, lat + d * 0.6].join(",");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${lat}%2C${lng}`;
}

export default async function MapSection({ businesses }: { businesses: Business[] }) {
  const { t } = await getT();
  const withDir = businesses.map((b) => ({ b, url: directionsUrl(b) })).filter((x) => x.url);
  const shown = withDir.slice(0, 4);
  const c = CITY_CENTER; // always centred on Main Bazar, as the note on the page says

  return (
    <section className="mz-mapsec" id="map" data-badge="1" data-label={t("mz.map.chap").split("·")[1]?.trim() ?? ""}>
      <iframe className="mz-osm" title={t("mz.map.frame")} src={osmEmbedUrl(c.lat, c.lng)} loading="lazy" referrerPolicy="no-referrer" />
      <div className="mz-over" style={{ pointerEvents: "none" }}>
        <div style={{ alignSelf: "flex-start", paddingTop: 50 }}>
          <p className="mz-mono">{t("mz.map.chap")}</p>
          <SplitText as="h2" text={t("mz.map.title")} />
          <p className="mz-mono mz-dim" style={{ maxWidth: 340, marginTop: 20, background: "rgba(12,10,9,.7)", padding: 10, borderRadius: 10 }}>{t("mz.map.note")}</p>
        </div>
        <aside className="mz-rail" aria-label={t("mz.map.rail")} style={{ pointerEvents: "auto" }}>
          <p className="mz-mono mz-dim" style={{ padding: "14px 0 6px" }}>{t("mz.map.rail")}</p>
          {shown.map(({ b, url }) => (
            <a key={b.id} href={url!} target="_blank" rel="noopener noreferrer">
              <span className="mz-serif" style={{ fontSize: 26 }}>{b.name}</span>
              <span className="mz-mono">{t("mz.map.dir")}</span>
            </a>
          ))}
          <Link href="/businesses">
            <span className="mz-mono mz-dim">{withDir.length > shown.length ? t("mz.map.more", { n: withDir.length - shown.length }) : ""}</span>
            <span className="mz-mono">{t("mz.all.shops", { n: businesses.length })}</span>
          </Link>
        </aside>
      </div>
      <p className="mz-mono mz-dim" style={{ position: "absolute", right: 12, bottom: 8, zIndex: 3, fontSize: 10 }}>© OpenStreetMap contributors</p>
    </section>
  );
}
