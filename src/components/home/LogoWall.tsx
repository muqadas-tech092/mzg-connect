import Image from "next/image";
import Link from "next/link";
import SplitText from "../SplitText";
import { getT } from "@/lib/i18n-server";
import type { Business } from "@/lib/types";

/** Every business with its own logo, each linking to that business's profile. */
export default async function LogoWall({ businesses }: { businesses: Business[] }) {
  const { t } = await getT();
  const list = businesses.filter((b) => b.logo);
  if (list.length === 0) return null;
  return (
    <section className="mz-wrap" style={{ padding: "0 var(--pad) 110px" }} aria-labelledby="mz-wall-title">
      <div className="mz-chap" style={{ margin: "0 calc(var(--pad) * -1)" }}>
        <span>{t("mz.wall.chap")}</span>
        <span>{t("mz.n.shops", { n: list.length })}</span>
      </div>
      <SplitText as="h2" text={t("mz.wall.h1")} em={t("mz.wall.h2")} className="mz-catH" />
      <ul className="mz-wall" id="mz-wall-title" style={{ listStyle: "none" }}>
        {list.map((b) => (
          <li key={b.id} className="mz-rv">
            <Link href={`/businesses/${b.slug}`} aria-label={b.name}>
              <span className="mz-lg"><Image src={b.logo!} alt="" fill sizes="150px" style={{ objectFit: "contain" }} /></span>
              <span className="mz-nm">{b.name}</span>
              <span className="mz-vw mz-mono">{t("mz.wall.view")}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
