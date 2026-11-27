"use client";

import Image from "next/image";
import Link from "next/link";
import { CATEGORIES } from "@/data/businesses";
import { telUrl, whatsappUrl } from "@/lib/links";
import type { Business } from "@/lib/types";
import CategoryIcon from "./CategoryIcon";
import { initials } from "@/lib/text";
import { localizeCategory } from "@/lib/i18n";
import { useT } from "./LangProvider";

export default function BusinessCard({ business: b }: { business: Business }) {
  const { lang, t } = useT();
  const catRaw = CATEGORIES.find((c) => c.id === b.category);
  const cat = catRaw ? localizeCategory(catRaw, lang) : undefined;
  const contacts = [
    telUrl(b.phone) && t("card.phone"),
    whatsappUrl(b.whatsapp) && t("card.whatsapp"),
    Object.values(b.social).some(Boolean) && t("card.social"),
  ].filter(Boolean) as string[];

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Link href={`/businesses/${b.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-sand" aria-label={t("card.view", { name: b.name })}>
        {b.cover ? (
          <Image src={b.cover} alt={t("card.cover", { name: b.name })} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
        ) : b.logo ? (
          <Image src={b.logo} alt={t("card.logo", { name: b.name })} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="bg-ivory object-contain transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <Image src="/images/placeholder-cover.svg" alt="" fill sizes="33vw" className="object-cover" />
        )}
        {b.cover && <span className="absolute left-3 top-3 grid h-11 w-11 place-items-center overflow-hidden rounded-full border-2 border-white bg-teal text-sm font-semibold text-ivory shadow">
          {b.logo ? <Image src={b.logo} alt="" width={44} height={44} className="h-full w-full bg-white object-contain" /> : initials(b.name)}
        </span>}
        {b.isPlaceholder && (
          <span className="absolute right-3 top-3 rounded-full bg-charcoal/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">{t("card.sample")}</span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: cat?.color }}>
          {cat && <CategoryIcon id={cat.id} className="h-4 w-4" />}
          {cat?.label}
        </p>
        <h3 className="mt-2 font-display text-xl leading-snug text-teal">{b.name}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-charcoal/75">{b.shortIntro}</p>

        <dl className="mt-4 space-y-1 text-xs text-charcoal/65">
          <div className="flex gap-2">
            <dt className="font-semibold">{t("card.location")}</dt>
            <dd>{b.address || (b.mapUrl ? t("card.seeMaps") : t("card.addrTbd"))}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="font-semibold">{t("card.contact")}</dt>
            <dd>{contacts.length ? contacts.join(" · ") : t("card.detailsTbd")}</dd>
          </div>
        </dl>

        <Link href={`/businesses/${b.slug}`} className="btn-outline mt-5 self-start">
          {t("card.profile")}
        </Link>
      </div>
    </article>
  );
}
