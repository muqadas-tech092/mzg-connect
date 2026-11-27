"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import CategoryIcon from "./CategoryIcon";
import { localizeCategory } from "@/lib/i18n";
import { useT } from "./LangProvider";
import Reveal from "./Reveal";
import type { Business, Category } from "@/lib/types";

export default function CategoryCards({ categories, businesses }: { categories: Category[]; businesses: Business[] }) {
  const { lang, t } = useT();
  const reduce = useReducedMotion();
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {categories.map((c, i) => {
        const count = businesses.filter((b) => b.category === c.id).length;
        const L = localizeCategory(c, lang);
        return (
          <li key={c.id}>
            <Reveal delay={i * 0.06} className="h-full">
              <Link
                href={`/businesses?category=${c.id}`}
                className="group relative block h-full overflow-hidden rounded-2xl bg-forest p-6 text-ivory shadow-card transition-shadow hover:shadow-lift"
              >
                {/* Decorative accent; swap for category photography when real images are available. */}
                <span aria-hidden="true" className="absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-25 transition-transform duration-700 group-hover:scale-125" style={{ background: c.color }} />
                <motion.span
                  whileHover={reduce ? undefined : { rotate: -8, scale: 1.1 }}
                  className="relative grid h-12 w-12 place-items-center rounded-xl bg-white/10 text-gold"
                >
                  <CategoryIcon id={c.id} />
                </motion.span>
                <h3 className="relative mt-6 font-display text-xl">{L.label}</h3>
                <p className="relative mt-1 text-sm text-ivory/70">{L.blurb}</p>
                <p className="relative mt-4 text-xs font-semibold uppercase tracking-wider text-gold">
                  {t(count === 1 ? "cat.one" : "cat.many", { n: count })}
                </p>
              </Link>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
