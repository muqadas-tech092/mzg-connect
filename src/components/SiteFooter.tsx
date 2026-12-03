import Link from "next/link";
import { AREAS, inArea } from "@/lib/areas";
import { getT } from "@/lib/i18n-server";
import { localizeCategory } from "@/lib/i18n";
import { whatsappUrl } from "@/lib/links";
import { listBusinesses, usedCategories } from "@/lib/repository";

/** Plain footer: a link to every page of the site, grouped. Only categories and bazaars that really have shops are listed. */
export default async function SiteFooter({ count }: { count: number }) {
  const { lang, t } = await getT();
  const all = await listBusinesses();
  const cats = usedCategories(all).map((c) => localizeCategory(c, lang));
  const areas = AREAS.filter((a) => all.some((b) => inArea(b, a.id)));
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  const wa = whatsappUrl(process.env.NEXT_PUBLIC_CONTACT_WHATSAPP);

  return (
    <footer className="mz-foot">
      <div className="mz-cols mz-mono">
        <div className="mz-rv">
          <div className="mz-dim">{t("mz.f.browse")}</div>
          <p>
            <Link href="/">{t("nav.home")}</Link><br />
            <Link href="/businesses">{t("footer.all")}</Link><br />
            <Link href="/categories">{t("nav.categories")}</Link><br />
            <Link href="/#map">{t("footer.map")}</Link>
          </p>
        </div>
        <div className="mz-rv">
          <div className="mz-dim">{t("nav.categories")}</div>
          <p>
            {cats.map((c, i) => (
              <span key={c.id}>{i > 0 && <br />}<Link href={`/categories/${c.id}`}>{c.label}</Link></span>
            ))}
            {areas.map((a) => <span key={a.id}><br /><Link href={`/areas/${a.id}`}>{t(a.key)}</Link></span>)}
          </p>
        </div>
        <div className="mz-rv">
          <div className="mz-dim">{t("mz.f.owners")}</div>
          <p>
            <Link href="/list-your-business">{t("nav.list")}</Link>
            {wa && <><br /><a href={wa} target="_blank" rel="noopener noreferrer">{t("footer.whatsapp")}</a></>}
            {email && <><br /><a href={`mailto:${email}`}>{email}</a></>}
          </p>
        </div>
        <div className="mz-rv">
          <div className="mz-dim">MZG CONNECT</div>
          <p>
            <Link href="/about">{t("mz.f.about")}</Link><br />
            <Link href="/contact">{t("mz.f.contact")}</Link><br />
            <Link href="/privacy">{t("mz.f.privacy")}</Link>
          </p>
        </div>
      </div>
      <div className="mz-bar mz-mono">
        <span>{t("footer.legal", { year: new Date().getFullYear() })}</span>
        <span>{t("mz.f.city")} · {t("mz.f.prov")} · {t("mz.f.listed", { n: count })}</span>
      </div>
    </footer>
  );
}
