import Reveal from "./Reveal";
import ListingCTA from "./ListingCTA";
import { getT } from "@/lib/i18n-server";

export async function WhySection() {
  const { t } = await getT();
  const WHY = (["1", "2", "3"] as const).map((n) => ({ t: t(`why.${n}.t`), d: t(`why.${n}.d`) }));
  return (
    <section id="about" className="bg-sand/60 py-20">
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">{t("why.eyebrow")}</p>
          <h2 className="mt-3 font-display text-3xl text-teal sm:text-4xl">{t("why.title")}</h2>
        </Reveal>
        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {WHY.map((w, i) => (
            <li key={i}>
              <Reveal delay={i * 0.08} className="h-full rounded-2xl bg-white p-7 shadow-card">
                <span className="font-display text-3xl text-gold">0{i + 1}</span>
                <h3 className="mt-3 font-display text-xl text-teal">{w.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/75">{w.d}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export async function HowItWorks() {
  const { t } = await getT();
  const STEPS = (["1", "2", "3"] as const).map((n) => ({ t: t(`how.${n}.t`), d: t(`how.${n}.d`) }));
  return (
    <section className="py-20">
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">{t("how.eyebrow")}</p>
          <h2 className="mt-3 font-display text-3xl text-teal sm:text-4xl">{t("how.title")}</h2>
        </Reveal>
        <ol className="mt-12 grid gap-8 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={i}>
              <Reveal delay={i * 0.08} className="text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-teal font-display text-xl text-gold">{i + 1}</span>
                <h3 className="mt-4 font-display text-xl text-teal">{s.t}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm text-charcoal/75">{s.d}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export async function JoinCTA() {
  const { t } = await getT();
  return (
    <section className="bg-forest py-20 text-center text-ivory">
      <Reveal className="container-x">
        <p className="eyebrow">{t("join.eyebrow")}</p>
        <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl sm:text-4xl">{t("join.title")}</h2>
        <p className="mx-auto mt-4 max-w-xl text-ivory/80">{t("join.sub")}</p>
        <ListingCTA />
      </Reveal>
    </section>
  );
}
