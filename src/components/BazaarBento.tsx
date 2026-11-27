"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

const TILES = [
  { src: "night-shop", pos: "center 55%", cls: "col-span-2 row-span-2" },
  { src: "chillies", pos: "center 60%", cls: "row-span-2" },
  { src: "mangoes", pos: "center 35%", cls: "row-span-2" },
  { src: "umbrella-stall", pos: "center 40%", cls: "md:col-span-2" },
  { src: "signs-lane", pos: "center 35%", cls: "row-span-2" },
  { src: "awning-street", pos: "center 60%", cls: "row-span-2" },
  { src: "waistcoats", pos: "center", cls: "md:col-span-2" },
  { src: "fruit-stall", pos: "center 75%", cls: "md:col-span-2" },
  { src: "jewellers-signs", pos: "center 30%", cls: "md:col-span-2" },
];

/** Bento photo grid; each tile is revealed with a curtain wipe as it scrolls into view. */
export default function BazaarBento({ eyebrow, title, credit }: { eyebrow: string; title: string; credit: string }) {
  const reduced = !!useReducedMotion();
  return (
    <section aria-labelledby="gallery-title" className="bg-ivory py-20">
      <div className="container-x">
        <div className="mb-10 flex flex-col gap-2 sm:mb-14">
          <p className="eyebrow">{eyebrow}</p>
          <h2 id="gallery-title" className="max-w-xl font-display text-3xl text-teal sm:text-5xl">{title}</h2>
        </div>
        <motion.div
          dir="ltr"
          className="grid auto-rows-[150px] grid-cols-2 gap-3 md:auto-rows-[190px] md:grid-cols-4"
          initial={reduced ? "show" : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.05 }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }}
        >
          {TILES.map((t) => (
            <motion.div
              key={t.src}
              className={`relative overflow-hidden rounded-3xl bg-sand ${t.cls}`}
              variants={{
                hidden: { clipPath: "inset(100% 0 0 0 round 24px)" },
                show: { clipPath: "inset(0% 0 0 0 round 24px)", transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] } },
              }}
            >
              <motion.div
                className="absolute inset-0"
                variants={{ hidden: { scale: 1.25 }, show: { scale: 1, transition: { duration: 1.4, ease: [0.22, 1, 0.36, 1] } } }}
              >
                <Image src={`/images/bazaar/${t.src}.jpg`} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" style={{ objectPosition: t.pos }} />
              </motion.div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-teal/35 via-transparent to-transparent" />
            </motion.div>
          ))}
        </motion.div>
        <p className="mt-6 text-xs text-charcoal/55">{credit}</p>
      </div>
    </section>
  );
}
