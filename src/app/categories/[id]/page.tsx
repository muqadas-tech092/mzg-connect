import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ResultRow } from "@/components/BusinessSearch";
import SplitText from "@/components/SplitText";
import { CATEGORIES } from "@/data/businesses";
import { PLACEHOLDERS } from "@/lib/areas";
import { getT } from "@/lib/i18n-server";
import { localizeCategory } from "@/lib/i18n";
import { listBusinesses } from "@/lib/repository";
import { absUrl, jsonLd } from "@/lib/site";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const c = CATEGORIES.find((x) => x.id === id);
  if (!c) return { title: "Category not found", robots: { index: false, follow: false } };
  const n = (await listBusinesses()).filter((b) => b.category === id).length;
  const title = `${c.label} in Muzaffargarh`;
  const description =
    n > 0
      ? `${c.blurb} Browse ${n} ${n === 1 ? "listed business" : "listed businesses"} for ${c.label.toLowerCase()} in Muzaffargarh, with photos, locations and WhatsApp contact.`
      : `${c.label} in Muzaffargarh. No businesses are listed here yet.`;
  return {
    title,
    description,
    alternates: { canonical: `/categories/${c.id}` },
    robots: n > 0 ? undefined : { index: false, follow: true },
    openGraph: { title, description, images: [{ url: absUrl("/opengraph-image"), alt: "MZG CONNECT, local businesses in Muzaffargarh" }], type: "website", url: absUrl(`/categories/${c.id}`), siteName: "MZG CONNECT" },
  };
}

export default async function CategoryPage({ params }: Params) {
  const id = (await params).id;
  const raw = CATEGORIES.find((c) => c.id === id);
  if (!raw) notFound();
  const { lang, t } = await getT();
  const c = localizeCategory(raw, lang);
  const all = await listBusinesses();
  const list = all.filter((b) => b.category === id);
  const others = CATEGORIES.filter((x) => x.id !== id && all.some((b) => b.category === x.id));
  const idx = Math.max(0, CATEGORIES.findIndex((x) => x.id === id));

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absUrl("/") },
        { "@type": "ListItem", position: 2, name: "Categories", item: absUrl("/categories") },
        { "@type": "ListItem", position: 3, name: raw.label, item: absUrl(`/categories/${id}`) },
      ],
    },
    ...(list.length > 0
      ? [{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `${raw.label} in Muzaffargarh`,
          itemListElement: list.map((b, i) => ({ "@type": "ListItem", position: i + 1, url: absUrl(`/businesses/${b.slug}`), name: b.name })),
        }]
      : []),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <section className="mz-hero" style={{ minHeight: "78svh" }}>
        <div className="mz-bg"><Image src={PLACEHOLDERS[(idx * 2 + 4) % PLACEHOLDERS.length]} alt="" fill priority sizes="100vw" style={{ objectFit: "cover" }} /></div>
        <div>
          <nav className="mz-crumbs mz-mono" aria-label="Breadcrumb">
            <Link href="/">{t("mz.pf.home")}</Link><span>/</span><Link href="/categories">{t("nav.categories")}</Link><span>/</span><span>{c.label}</span>
          </nav>
          <p className="mz-mono" style={{ opacity: 0.85 }}>{t("mz.cats.eyebrow")} · {String(idx + 1).padStart(2, "0")}</p>
        </div>
        <div>
          <SplitText as="h1" text={c.label} />
          <p style={{ maxWidth: 520, marginTop: 20, fontSize: 20, color: "#e6dfcf" }}>{c.blurb}</p>
          <div className="mz-chips"><span className="mz-chip">{t("mz.catp.count", { n: list.length })}</span><span className="mz-chip">{t("mz.tag.placeholder")}</span></div>
        </div>
        <div className="mz-hero-bottom"><div className="mz-mark" aria-hidden="true" style={{ fontSize: "clamp(70px,18vw,300px)" }}>{String(idx + 1).padStart(2, "0")}</div></div>
      </section>

      <div className="mz-res" style={{ paddingTop: 20 }}>
        {list.length === 0 ? (
          <div className="mz-empty" style={{ marginTop: 40 }}>
            <p className="mz-serif" style={{ fontSize: 40 }}>{t("mz.catp.none")}</p>
            <p style={{ marginTop: 14 }}><Link className="mz-btn p" href="/list-your-business">{t("nav.list")}</Link></p>
          </div>
        ) : (
          list.map((b, i) => <ResultRow key={b.id} b={b} i={i} />)
        )}
      </div>

      {others.length > 0 && (
        <section className="mz-on-ink" style={{ padding: "60px var(--pad) 90px" }}>
          <p className="mz-mono mz-dim">{t("mz.catp.other")}</p>
          <div className="mz-rows" style={{ borderColor: "var(--line-d)", marginTop: 20 }}>
            {others.map((o, i) => {
              const lo = localizeCategory(o, lang);
              const n = all.filter((b) => b.category === o.id).length;
              return (
                <Link key={o.id} className="mz-row" style={{ borderColor: "var(--line-d)" }} href={`/categories/${o.id}`}>
                  <span className="mz-mono">{String(i + 1).padStart(2, "0")}</span>
                  <span className="mz-big">{lo.label}</span>
                  <span className="mz-mono mz-dim mz-hide-m">{lo.blurb}</span>
                  <span className="mz-mono">{t(n === 1 ? "mz.n.shop" : "mz.n.shops", { n })} →</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
