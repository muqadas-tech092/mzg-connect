import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ResultRow } from "@/components/BusinessSearch";
import SplitText from "@/components/SplitText";
import { AREAS, inArea } from "@/lib/areas";
import { getT } from "@/lib/i18n-server";
import { listBusinesses } from "@/lib/repository";
import { absUrl, jsonLd } from "@/lib/site";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const area = AREAS.find((a) => a.id === id);
  if (!area) return { title: "Area not found", robots: { index: false, follow: false } };
  const { t } = await getT();
  const name = t(area.key);
  const n = (await listBusinesses()).filter((b) => inArea(b, id)).length;
  const title = `Shops in ${name}, Muzaffargarh`;
  const description =
    n > 0
      ? `${n} ${n === 1 ? "business" : "businesses"} listed in ${name}, Muzaffargarh. See what each shop sells, where it is and message it on WhatsApp.`
      : `${name}, Muzaffargarh. No shops are listed here yet.`;
  return {
    title,
    description,
    alternates: { canonical: `/areas/${id}` },
    robots: n > 0 ? undefined : { index: false, follow: true },
    openGraph: { title, description, images: [{ url: absUrl("/opengraph-image"), alt: "MZG CONNECT, local businesses in Muzaffargarh" }], type: "website", url: absUrl(`/areas/${id}`), siteName: "MZG CONNECT" },
  };
}

export default async function AreaPage({ params }: Params) {
  const { id } = await params;
  const area = AREAS.find((a) => a.id === id);
  if (!area) notFound();
  const { t } = await getT();
  const name = t(area.key);
  const all = await listBusinesses();
  const list = all.filter((b) => inArea(b, id));
  const others = AREAS.filter((a) => a.id !== id && all.some((b) => inArea(b, a.id)));

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absUrl("/") },
        { "@type": "ListItem", position: 2, name: "Businesses", item: absUrl("/businesses") },
        { "@type": "ListItem", position: 3, name, item: absUrl(`/areas/${id}`) },
      ],
    },
    ...(list.length > 0
      ? [{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `Shops in ${name}, Muzaffargarh`,
          itemListElement: list.map((b, i) => ({ "@type": "ListItem", position: i + 1, url: absUrl(`/businesses/${b.slug}`), name: b.name })),
        }]
      : []),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <section className="mz-hero" style={{ minHeight: "68svh" }}>
        <div className="mz-bg">
          <Image src={area.image} alt={`${name}, Muzaffargarh`} fill priority sizes="100vw" style={{ objectFit: "cover", objectPosition: area.pos }} />
        </div>
        <div>
          <nav className="mz-crumbs mz-mono" aria-label="Breadcrumb">
            <Link href="/">{t("mz.pf.home")}</Link><span>/</span><Link href="/businesses">{t("mz.menu.shops")}</Link><span>/</span><span>{name}</span>
          </nav>
          <p className="mz-mono" style={{ opacity: 0.85 }}>Muzaffargarh</p>
        </div>
        <div>
          <SplitText as="h1" text={name} />
          <div className="mz-chips"><span className="mz-chip">{t("mz.catp.count", { n: list.length })}</span></div>
        </div>
        <div className="mz-hero-bottom" />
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
        <p className="mz-mono" style={{ padding: "10px var(--pad) 60px", display: "flex", gap: 24, flexWrap: "wrap" }}>
          {others.map((o) => <Link key={o.id} href={`/areas/${o.id}`}>{t(o.key)} →</Link>)}
        </p>
      )}
    </>
  );
}
