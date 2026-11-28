"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { localizeCategory } from "@/lib/i18n";
import { categoryImage } from "@/lib/category-images";
import { useT } from "../LangProvider";
import type { Category } from "@/lib/types";

/** Large category rows on the left, a sticky photo panel on the right that follows hover/focus. */
export default function CategoriesIndex({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const { lang, t } = useT();
  const [active, setActive] = useState(0);
  const cur = categories[active] ? localizeCategory(categories[active], lang) : null;

  return (
    <div className="mz-cats">
      <ul>
        {categories.map((c, i) => {
          const lc = localizeCategory(c, lang);
          const n = counts[c.id] ?? 0;
          return (
            <li key={c.id}>
              <Link href={`/categories/${c.id}`} className={i === active ? "mz-on" : ""} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                <span className="mz-mono">{String(i + 1).padStart(2, "0")}</span>
                <span className="mz-serif">{lc.label}</span>
                <span className="mz-mono">{t(n === 1 ? "mz.n.shop" : "mz.n.shops", { n })}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mz-panel" aria-hidden="true">
        {categories.map((c, i) => {
          const src = categoryImage(c.id);
          return src ? <Image key={c.id} src={src} alt="" fill sizes="40vw" className={i === active ? "mz-on" : ""} style={{ objectFit: "cover" }} /> : null;
        })}
        <div className="mz-cap mz-mono">
          <span>{cur?.label}</span>
          <span>{t("mz.tag.placeholder")}</span>
        </div>
      </div>
    </div>
  );
}
