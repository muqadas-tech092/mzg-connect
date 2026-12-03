"use client";

import Link from "next/link";
import { localizeCategory } from "@/lib/i18n";
import { useT } from "../LangProvider";
import CategoryIcon from "../CategoryIcon";
import type { Category } from "@/lib/types";

export default function CategoryTiles({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const { lang, t } = useT();
  return (
    <section className="mz-ctile mz-rv" aria-label={t("hero.browse")}>
      <p className="mz-ct-k">{t("hero.browse")}</p>
      <ul>
        {categories.map((c) => (
          <li key={c.id}>
            <Link href={`/categories/${c.id}`}>
              <CategoryIcon id={c.id} className="mz-ct-i" />
              <b>{localizeCategory(c, lang).label}</b>
              <i>{t(counts[c.id] === 1 ? "mz.n.shop" : "mz.n.shops", { n: counts[c.id] ?? 0 })}</i>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
