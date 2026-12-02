import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import SplitText from "@/components/SplitText";
import ProfileTracker from "@/components/ProfileTracker";
import { PhotoGrid, PromoGrid } from "@/components/ProfileMedia";
import { osmEmbedUrl } from "@/components/home/MapSection";
import { ResultRow } from "@/components/BusinessSearch";
import { CATEGORIES } from "@/data/businesses";
import { placeholderFor } from "@/lib/areas";
import { shopImage } from "@/lib/shop-images";
import { getT } from "@/lib/i18n-server";
import { localizeCategory, type Key } from "@/lib/i18n";
import { directionsUrl, hasCoords, telUrl, whatsappUrl } from "@/lib/links";
import { getBusinessBySlug, listBusinesses } from "@/lib/repository";
import { absUrl, businessSchema, jsonLd } from "@/lib/site";
import { enquiryKindFor, enquiryMessage, whatsappLink } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const b = await getBusinessBySlug((await params).slug);
  if (!b) return { title: "Business not found", robots: { index: false, follow: false } };
  const cat = CATEGORIES.find((c) => c.id === b.category)?.label ?? "Business";
  const withBrand = `${b.name} | ${cat} in Muzaffargarh | MZG CONNECT`;
  const plain = `${b.name} | ${cat} in Muzaffargh`.replace("Muzaffargh", "Muzaffargarh");
  const title = { absolute: withBrand.length <= 68 ? withBrand : plain.length <= 68 ? plain : `${b.name} | Muzaffargarh` };
  const where = b.address ? ` Find it at ${b.address}.` : " Located in Muzaffargarh, Punjab.";
  const base = (b.shortIntro || `${b.name} is a ${cat.toLowerCase()} in Muzaffargarh.`).trim().replace(/\s+/g, " ");
  const tail = `${where} View photos, contact details and message on WhatsApp via MZG Connect.`;
  let description = `${base}${/[.!?]$/.test(base) ? "" : "."}${tail}`;
  if (description.length > 160) description = description.slice(0, 157).replace(/\s+\S*$/, "") + "...";
  const img = b.cover || b.logo || b.gallery[0] || null;
  return {
    title,
    description,
    alternates: { canonical: `/businesses/${b.slug}` },
    openGraph: {
      title: title.absolute,
      description,
      type: "website",
      url: absUrl(`/businesses/${b.slug}`),
      siteName: "MZG CONNECT",
      ...(img ? { images: [{ url: absUrl(img), alt: `${b.name}, ${cat} in Muzaffargarh` }] } : {}),
    },
    twitter: { card: "summary_large_image", title: title.absolute, description },
  };
}

const SOCIAL_LABELS: Record<string, string> = { facebook: "Facebook", instagram: "Instagram", tiktok: "TikTok", youtube: "YouTube", x: "X" };

export default async function BusinessPage({ params }: Params) {
  const b = await getBusinessBySlug((await params).slug);
  if (!b) notFound();
  const { lang, t } = await getT();

  const catRaw = CATEGORIES.find((c) => c.id === b.category);
  const cat = catRaw ? localizeCategory(catRaw, lang) : undefined;
  const generalWa = whatsappLink(b.whatsapp, enquiryMessage(lang, b));
  const tel = telUrl(b.phone);
  const dir = directionsUrl(b);
  const socials = Object.entries(b.social).filter(([, v]) => v) as [string, string][];
  const hero = b.cover || shopImage(b.slug) || placeholderFor(4);
  const heroAlt = b.cover ? `${b.name}${cat ? `, ${cat.label}` : ""}, Muzaffargarh` : "";
  const kind = enquiryKindFor(b.category);
  const askLabel = t(kind === "order" ? "mz.pf.order" : kind === "book" ? "mz.pf.book" : "mz.pf.ask");
  const similar = (await listBusinesses()).filter((x) => x.category === b.category && x.id !== b.id).slice(0, 3);

  const facts: { k: string; v: React.ReactNode }[] = [];
  if (cat) facts.push({ k: t("mz.pf.category"), v: <Link href={`/categories/${b.category}`}>{cat.label}</Link> });
  if (b.address) facts.push({ k: t("mz.biz.where"), v: b.address });
  facts.push({ k: t("biz.hours"), v: b.openingHours.length ? b.openingHours.map((h) => `${h.day} ${h.hours}`).join(" · ") : t("mz.biz.hoursNone") });
  if (tel) facts.push({ k: t("card.phone"), v: <a href={tel} dir="ltr" data-track="call">{b.phone}</a> });
  if (b.email) facts.push({ k: "Email", v: <a href={`mailto:${b.email}`}>{b.email}</a> });
  if (b.website) facts.push({ k: "Web", v: <a href={b.website} target="_blank" rel="noopener noreferrer">{b.website.replace(/^https?:\/\//, "")}</a> });
  if (socials.length) facts.push({ k: t("biz.follow"), v: socials.map(([k, v], i) => (<span key={k}>{i > 0 && " · "}<a href={v} target="_blank" rel="noopener noreferrer">{SOCIAL_LABELS[k] ?? k}</a></span>)) });

  // Sections that have real content, numbered in order. Empty ones (no services, no photos) are left out entirely.
  const promos = b.promos ?? [];
  const items = (b.serviceItems ?? []).filter((x) => x.name);
  const mediaLabels = { close: t("pf.close"), prev: t("pf.prev"), next: t("pf.next"), of: t("pf.of"), open: t("pf.open") };
  const sections = ["facts", ...(b.services.length || items.length ? ["offer"] : []), ...(b.gallery.length ? ["photos"] : []), ...(promos.length ? ["promos"] : []), "map", ...(similar.length ? ["more"] : [])];
  const no = (id: string) => String(sections.indexOf(id) + 1).padStart(2, "0");

  const contactWa = whatsappUrl(process.env.NEXT_PUBLIC_CONTACT_WHATSAPP, `Correction for ${b.name} (${absUrl(`/businesses/${b.slug}`)}): `);
  const correctionHref = contactWa ?? "/contact";
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absUrl("/") },
      { "@type": "ListItem", position: 2, name: "Shops", item: absUrl("/businesses") },
      ...(catRaw ? [{ "@type": "ListItem", position: 3, name: catRaw.label, item: absUrl(`/categories/${catRaw.id}`) }] : []),
      { "@type": "ListItem", position: catRaw ? 4 : 3, name: b.name, item: absUrl(`/businesses/${b.slug}`) },
    ],
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd([businessSchema(b), breadcrumb]) }} />
      <ProfileTracker slug={b.slug} />

      <section className="mz-prof-hero">
        <Image src={hero} alt={heroAlt} fill priority sizes="100vw" style={{ objectFit: "cover", opacity: 0.85 }} />
        <div style={{ paddingBottom: 10, width: "100%" }}>
          <nav className="mz-crumbs mz-mono" aria-label="Breadcrumb">
            <Link href="/">{t("mz.pf.home")}</Link><span>/</span>
            <Link href="/businesses">{t("mz.menu.shops")}</Link>
            {cat && <><span>/</span><Link href={`/categories/${b.category}`}>{cat.label}</Link></>}
          </nav>
          {b.logo && (
            <span className="mz-logo-plate"><Image src={b.logo} alt={t("card.logo", { name: b.name })} width={96} height={96} style={{ objectFit: "contain", width: "auto", height: "auto", maxWidth: "100%", maxHeight: "100%" }} /></span>
          )}
          <p className="mz-mono">{cat?.label}{b.address ? ` · ${b.address}` : ""}</p>
          <SplitText as="h1" text={b.name} className="mz-pname" dir={/^[ -~]+$/.test(b.name) ? "ltr" : undefined} />
          {b.shortIntro && <p className="mz-prof-intro">{b.shortIntro}</p>}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 20, flexWrap: "wrap", marginTop: 18 }}>
            <p className="mz-mono mz-status"><i />{b.isPlaceholder ? t("card.sample") : t("mz.status.listed")}</p>
            <div className="mz-btnrow" style={{ margin: 0 }}>
              {generalWa && <a className="mz-btn p" href={generalWa} target="_blank" rel="noopener noreferrer" data-track="whatsapp">{t("biz.chatWa")}</a>}
              {!generalWa && <span className="mz-mono mz-nowa">{t("pf.noWa")}</span>}
              {tel && <a className="mz-btn" style={{ color: "var(--paper)", borderColor: "var(--paper)" }} href={tel} data-track="call">{t("mz.pf.call")}</a>}
              {dir && <a className="mz-btn" style={{ color: "var(--paper)", borderColor: "var(--paper)" }} href={dir} target="_blank" rel="noopener noreferrer" data-track="directions">{t("mz.directions")}</a>}
            </div>
          </div>
        </div>
        {!b.cover && <span className="mz-tag mz-mono" style={{ position: "absolute", right: 16, bottom: 16, zIndex: 2, background: "rgba(20,17,15,.78)", color: "var(--paper)", padding: "6px 10px", borderRadius: 99 }}>{t("mz.tag.placeholder")}</span>}
      </section>

      <div className="mz-chap"><span>{no("facts")} · {t("mz.biz.facts")}</span><span>{t("biz.about")}</span></div>
      <section className="mz-two">
        <div className="mz-facts mz-mono">
          {facts.map((f) => (
            <div key={f.k}><span className="mz-dim">{f.k}</span><span>{f.v}</span></div>
          ))}
        </div>
        <div>
          <h2 className="mz-mono mz-dim" style={{ fontWeight: 400 }}>{t("biz.about")}</h2>
          <p className="mz-serif" style={{ fontSize: "clamp(26px,2.8vw,40px)", marginTop: 12, lineHeight: 1.15, whiteSpace: "pre-line" }}>{b.description}</p>
          <div className="mz-btnrow" style={{ marginTop: 30 }}>
            {generalWa && <a className="mz-btn p" href={generalWa} target="_blank" rel="noopener noreferrer" data-track="whatsapp">{t("biz.chatWa")}</a>}
            {tel && <a className="mz-btn" href={tel} data-track="call">{t("biz.call", { phone: b.phone ?? "" })}</a>}
          </div>
          {!generalWa && !tel && !b.email && !b.website && socials.length === 0 && <p className="mz-mono mz-dim" style={{ marginTop: 16 }}>{t("biz.contactTbd")}</p>}
        </div>
      </section>

      {(b.services.length > 0 || items.length > 0) && (
        <>
          <div className="mz-chap"><span>{no("offer")} · {t(`mz.pf.t.${b.category}` as Key)}</span><span>{items.length || b.services.length}</span></div>
          <section className="mz-wrap mz-offer">
            <h2 className="mz-serif">{t(`mz.pf.t.${b.category}` as Key)}</h2>
            <p className="mz-mono mz-dim">{t("mz.pf.sub")}</p>
            {items.length > 0 && (
              <ul className="mz-svc">
                {items.map((x) => {
                  const link = whatsappLink(b.whatsapp, enquiryMessage(lang, b, x.name));
                  return (
                    <li key={x.name} className="mz-rv">
                      {x.image && (
                        <div className="mz-svc-img"><Image src={x.image} alt={`${x.name}, ${b.name}`} fill sizes="(min-width:1000px) 25vw, (min-width:600px) 33vw, 100vw" style={{ objectFit: "cover" }} /></div>
                      )}
                      <div className="mz-svc-body">
                        <h3 className="mz-serif">{x.name}</h3>
                        {x.description && <p>{x.description}</p>}
                        {x.price && <p className="mz-svc-price"><span>{t("pf.price")}</span> {x.price}</p>}
                        {link && <a className="mz-btn" href={link} target="_blank" rel="noopener noreferrer" data-track="enquiry" aria-label={`${askLabel}: ${x.name}`}>{askLabel} <i aria-hidden="true">→</i></a>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {items.length === 0 && <ul>
              {b.services.map((s) => {
                // a line like "Brands: ..." is information, not something to order, so it gets no enquiry button
                const link = /^brands?\s*:/i.test(s) ? null : whatsappLink(b.whatsapp, enquiryMessage(lang, b, s));
                return (
                  <li key={s} className="mz-rv">
                    <span className="mz-serif">{s}</span>
                    {link && (
                      <a className="mz-btn" href={link} target="_blank" rel="noopener noreferrer" data-track="enquiry" aria-label={`${askLabel}: ${s}`}>
                        {askLabel} <i aria-hidden="true">→</i>
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>}
          </section>
        </>
      )}

      {b.gallery.length > 0 && (
        <>
          <div className="mz-chap"><span>{no("photos")} · {t("mz.biz.photos")}</span><span>{b.galleryIsStock ? t("mz.biz.stock") : b.gallery.length}</span></div>
          <section className="mz-disc" style={{ paddingTop: 40 }}>
            <PhotoGrid
              labels={mediaLabels}
              items={b.gallery.map((src, i) => ({ src, alt: `${b.name}, ${cat?.label ?? ""} in Muzaffargarh, photo ${i + 1}`, caption: b.name }))}
            />
          </section>
        </>
      )}

      {promos.length > 0 && (
        <>
          <div className="mz-chap"><span>{no("promos")} · {t("pf.promos")}</span><span>{promos.length}</span></div>
          <section className="mz-wrap mz-promosec">
            <p className="mz-mono mz-dim">{t("pf.promosSub")}</p>
            <PromoGrid
              labels={mediaLabels}
              items={promos.map((p, i) => ({ src: p.src, kind: p.kind, alt: `${p.title || (p.kind === "post" ? "Social media post" : "Flyer")} ${i + 1}, ${b.name}`, caption: p.title }))}
            />
          </section>
        </>
      )}

      <div className="mz-chap"><span>{no("map")} · {t("biz.location")}</span><span>{hasCoords(b) ? "OpenStreetMap" : t("mz.biz.mapNote")}</span></div>
      <section className="mz-mapsec" style={{ minHeight: "46vh" }}>
        {hasCoords(b) && <iframe className="mz-osm" title={t("biz.location")} src={osmEmbedUrl(b.lat, b.lng, 0.004)} loading="lazy" referrerPolicy="no-referrer" />}
        <div className="mz-over" style={{ minHeight: "46vh", alignItems: "flex-end", pointerEvents: "none" }}>
          <div>
            <p className="mz-mono">{b.address || (b.mapUrl ? t("biz.findMaps") : t("biz.addrTbd"))}</p>
            <h2 className="mz-serif" style={{ fontSize: "clamp(40px,5vw,78px)", marginTop: 12 }}>{t("mz.biz.openMaps")}</h2>
          </div>
          {dir && <a className="mz-btn" href={dir} target="_blank" rel="noopener noreferrer" data-track="directions" style={{ alignSelf: "flex-end", pointerEvents: "auto" }}>{hasCoords(b) ? t("biz.directions") : t("biz.openMaps")}</a>}
        </div>
      </section>

      {similar.length > 0 && (
        <>
          <div className="mz-chap"><span>{no("more")} · {t("mz.pf.more")}</span><span>{cat?.label}</span></div>
          <div className="mz-res" style={{ paddingTop: 10 }}>
            {similar.map((s, i) => <ResultRow key={s.id} b={s} i={i + 2} />)}
          </div>
        </>
      )}

      <div className="mz-sticky-act">
        {generalWa && <a className="mz-btn p" href={generalWa} target="_blank" rel="noopener noreferrer" data-track="whatsapp">{t("mz.whatsapp")}</a>}
        {tel && <a className="mz-btn" href={tel} data-track="call">{t("mz.pf.call")}</a>}
        {dir && <a className="mz-btn" href={dir} target="_blank" rel="noopener noreferrer" data-track="directions">{t("mz.directions")}</a>}
      </div>
      <p className="mz-mono" style={{ padding: "0 var(--pad) 60px", display: "flex", gap: 24, flexWrap: "wrap" }}>
        <Link href="/businesses">{t("biz.back")}</Link>
        <a href={correctionHref} {...(correctionHref.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {lang === "ur" ? "کوئی معلومات غلط ہے؟ درستی بھیجیں" : "Something wrong or missing? Send a correction"}
        </a>
      </p>
    </article>
  );
}
