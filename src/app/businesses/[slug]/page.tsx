import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import SplitText from "@/components/SplitText";
import { osmEmbedUrl } from "@/components/home/MapSection";
import { ResultRow } from "@/components/BusinessSearch";
import { CATEGORIES } from "@/data/businesses";
import { placeholderFor } from "@/lib/areas";
import { shopImage } from "@/lib/shop-images";
import { getT } from "@/lib/i18n-server";
import { localizeCategory } from "@/lib/i18n";
import { directionsUrl, hasCoords, telUrl, whatsappUrl } from "@/lib/links";
import { getBusinessBySlug, listBusinesses } from "@/lib/repository";
import { businessSchema, jsonLd } from "@/lib/site";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const b = await getBusinessBySlug((await params).slug);
  if (!b) return { title: "Business not found" };
  return {
    title: b.name,
    description: b.shortIntro,
    alternates: { canonical: `/businesses/${b.slug}` },
    openGraph: { title: b.name, description: b.shortIntro, type: "website", ...(b.cover || b.logo ? { images: [(b.cover || b.logo) as string] } : {}) },
  };
}

const SOCIAL_LABELS: Record<string, string> = { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", x: "X" };

export default async function BusinessPage({ params }: Params) {
  const b = await getBusinessBySlug((await params).slug);
  if (!b) notFound();
  const { lang, t } = await getT();

  const catRaw = CATEGORIES.find((c) => c.id === b.category);
  const cat = catRaw ? localizeCategory(catRaw, lang) : undefined;
  const wa = whatsappUrl(b.whatsapp, t("biz.waMsg", { name: b.name }));
  const tel = telUrl(b.phone);
  const dir = directionsUrl(b);
  const socials = Object.entries(b.social).filter(([, v]) => v) as [string, string][];
  const hero = b.cover || shopImage(b.slug) || placeholderFor(4);
  const similar = (await listBusinesses()).filter((x) => x.category === b.category && x.id !== b.id).slice(0, 3);

  const facts: { k: string; v: React.ReactNode }[] = [];
  if (b.address) facts.push({ k: t("mz.biz.where"), v: b.address });
  if (b.services.length) facts.push({ k: t("biz.services"), v: b.services.join(" · ") });
  facts.push({ k: t("biz.hours"), v: b.openingHours.length ? b.openingHours.map((h) => `${h.day} ${h.hours}`).join(" · ") : t("mz.biz.hoursNone") });
  if (tel) facts.push({ k: t("card.phone"), v: <a href={tel} dir="ltr">{b.phone}</a> });
  if (b.email) facts.push({ k: "Email", v: <a href={`mailto:${b.email}`}>{b.email}</a> });
  if (b.website) facts.push({ k: "Web", v: <a href={b.website} target="_blank" rel="noopener noreferrer">{b.website.replace(/^https?:\/\//, "")}</a> });
  if (socials.length) facts.push({ k: t("biz.follow"), v: socials.map(([k, v], i) => (<span key={k}>{i > 0 && " · "}<a href={v} target="_blank" rel="noopener noreferrer">{SOCIAL_LABELS[k] ?? k}</a></span>)) });
  facts.push({ k: t("mz.biz.verified"), v: t("mz.biz.notYet") });

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(businessSchema(b)) }} />

      <section className="mz-prof-hero">
        <Image src={hero} alt="" fill priority sizes="100vw" style={{ objectFit: "cover", opacity: 0.85 }} />
        <div style={{ paddingBottom: 10, width: "100%" }}>
          {b.logo && (
            <span className="mz-logo-plate"><Image src={b.logo} alt={t("card.logo", { name: b.name })} width={96} height={96} style={{ objectFit: "contain", width: "auto", height: "auto", maxWidth: "100%", maxHeight: "100%" }} /></span>
          )}
          <p className="mz-mono">{cat?.label}{b.address ? ` · ${b.address}` : ""}</p>
          <SplitText as="h1" text={b.name} className="mz-pname" />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 20, flexWrap: "wrap", marginTop: 18 }}>
            <p className="mz-mono mz-status"><i />{b.isPlaceholder ? t("card.sample") : t("mz.status.listed")}</p>
            <div className="mz-btnrow" style={{ margin: 0 }}>
              {wa && <a className="mz-btn p" href={wa} target="_blank" rel="noopener noreferrer">{t("biz.chatWa")}</a>}
              {dir && <a className="mz-btn" style={{ color: "var(--paper)", borderColor: "var(--paper)" }} href={dir} target="_blank" rel="noopener noreferrer">{t("mz.directions")}</a>}
            </div>
          </div>
        </div>
        {!b.cover && <span className="mz-tag mz-mono" style={{ position: "absolute", right: 16, bottom: 16, zIndex: 2, background: "rgba(20,17,15,.78)", color: "var(--paper)", padding: "6px 10px", borderRadius: 99 }}>{t("mz.tag.placeholder")}</span>}
      </section>

      <div className="mz-chap"><span>01 · {t("mz.biz.line")}</span>{b.logo && <span>{b.name}</span>}</div>
      <section className="mz-wrap" style={{ paddingBlock: 70 }}>
        <p className="mz-serif" style={{ fontSize: "clamp(34px,5vw,80px)", maxWidth: "20ch" }}>{b.shortIntro}</p>
      </section>

      <div className="mz-chap"><span>02 · {t("mz.biz.facts")}</span><span>{t("biz.about")}</span></div>
      <section className="mz-two">
        <div className="mz-facts mz-mono">
          {facts.map((f) => (
            <div key={f.k}><span className="mz-dim">{f.k}</span><span>{f.v}</span></div>
          ))}
        </div>
        <div>
          <p className="mz-mono mz-dim">{t("biz.about")}</p>
          <p className="mz-serif" style={{ fontSize: "clamp(26px,2.8vw,40px)", marginTop: 12, lineHeight: 1.15, whiteSpace: "pre-line" }}>{b.description}</p>
          <div className="mz-btnrow" style={{ marginTop: 30 }}>
            {wa && <a className="mz-btn p" href={wa} target="_blank" rel="noopener noreferrer">{t("biz.chatWa")}</a>}
            {tel && <a className="mz-btn" href={tel}>{t("biz.call", { phone: b.phone ?? "" })}</a>}
          </div>
          {!wa && !tel && !b.email && !b.website && socials.length === 0 && <p className="mz-mono mz-dim" style={{ marginTop: 16 }}>{t("biz.contactTbd")}</p>}
        </div>
      </section>

      <div className="mz-chap"><span>03 · {t("mz.biz.photos")}</span><span>{b.galleryIsStock ? t("mz.biz.stock") : b.gallery.length ? b.gallery.length : t("mz.tag.placeholder")}</span></div>
      <section className="mz-disc" style={{ paddingTop: 40 }}>
        {b.gallery.length > 0 ? (
          <ul style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", listStyle: "none" }}>
            {b.gallery.map((src, i) => (
              <li key={src} className="mz-img-rv" style={{ position: "relative", aspectRatio: "4/3" }}>
                <Image src={src} alt={`${b.name} ${i + 1}`} fill sizes="(min-width:900px) 25vw, 100vw" style={{ objectFit: "cover" }} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mz-empty" style={{ maxWidth: 760 }}>
            <p className="mz-mono mz-dim">{t("mz.biz.photoNote")}</p>
          </div>
        )}
      </section>

      <div className="mz-chap"><span>04 · {t("mz.biz.reviews")}</span><span>—</span></div>
      <section className="mz-wrap" style={{ paddingBlock: 60 }}>
        <div className="mz-empty" style={{ maxWidth: 760 }}>
          <p className="mz-serif" style={{ fontSize: 44 }}>{t("mz.biz.reviewsNone")}</p>
          <p className="mz-dim" style={{ marginTop: 8 }}>{t("mz.biz.reviewsBody")}</p>
          {wa && <div className="mz-btnrow"><a className="mz-btn" href={wa} target="_blank" rel="noopener noreferrer">{t("mz.biz.visited")}</a></div>}
        </div>
      </section>

      <div className="mz-chap"><span>05 · {t("biz.location")}</span><span>{hasCoords(b) ? "OpenStreetMap" : t("mz.biz.mapNote")}</span></div>
      <section className="mz-mapsec" style={{ minHeight: "46vh" }}>
        {hasCoords(b) && <iframe className="mz-osm" title={t("biz.location")} src={osmEmbedUrl(b.lat, b.lng, 0.004)} loading="lazy" referrerPolicy="no-referrer" />}
        <div className="mz-over" style={{ minHeight: "46vh", alignItems: "flex-end", pointerEvents: "none" }}>
          <div>
            <p className="mz-mono">{b.address || (b.mapUrl ? t("biz.findMaps") : t("biz.addrTbd"))}</p>
            <h2 className="mz-serif" style={{ fontSize: "clamp(40px,5vw,78px)", marginTop: 12 }}>{t("mz.biz.openMaps")}</h2>
          </div>
          {dir && <a className="mz-btn" href={dir} target="_blank" rel="noopener noreferrer" style={{ alignSelf: "flex-end", pointerEvents: "auto" }}>{hasCoords(b) ? t("biz.directions") : t("biz.openMaps")}</a>}
        </div>
      </section>

      {similar.length > 0 && (
        <>
          <div className="mz-chap"><span>06 · {t("mz.biz.next")}</span><span>{cat?.label}</span></div>
          <div className="mz-res" style={{ paddingTop: 10 }}>
            {similar.map((s, i) => <ResultRow key={s.id} b={s} i={i + 2} />)}
          </div>
        </>
      )}

      <div className="mz-sticky-act">
        {wa && <a className="mz-btn p" href={wa} target="_blank" rel="noopener noreferrer">{t("mz.whatsapp")}</a>}
        {dir && <a className="mz-btn" href={dir} target="_blank" rel="noopener noreferrer">{t("mz.directions")}</a>}
      </div>
      <p className="mz-mono" style={{ padding: "0 var(--pad) 60px" }}><Link href="/businesses">{t("biz.back")}</Link></p>
    </article>
  );
}
