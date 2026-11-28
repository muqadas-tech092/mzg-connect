import Link from "next/link";
import { AREAS, inArea } from "@/lib/areas";
import { getT } from "@/lib/i18n-server";
import { listBusinesses } from "@/lib/repository";
import { whatsappUrl } from "@/lib/links";

export default async function SiteFooter({ count }: { count: number }) {
  const { t } = await getT();
  const all = await listBusinesses();
  const areas = AREAS.filter((a) => all.some((b) => inArea(b, a.id)));
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  const wa = whatsappUrl(process.env.NEXT_PUBLIC_CONTACT_WHATSAPP);

  return (
    <footer className="mz-foot">
      <div className="mz-cols mz-mono">
        <div>
          <div className="mz-dim">{t("mz.f.visit")}</div>
          <p>{t("mz.f.city")}<br />{t("mz.f.prov")}</p>
        </div>
        <div>
          <div className="mz-dim">{t("mz.f.browse")}</div>
          <p>
            <Link href="/businesses">{t("footer.all")}</Link><br />
            <Link href="/categories">{t("nav.categories")}</Link><br />
            <Link href="/#map">{t("footer.map")}</Link>
            {areas.map((a) => <span key={a.id}><br /><Link href={`/areas/${a.id}`}>{t(a.key)}</Link></span>)}
          </p>
        </div>
        <div>
          <div className="mz-dim">{t("mz.f.owners")}</div>
          <p>
            <Link href="/list-your-business">{t("nav.list")}</Link><br />
            {wa ? <a href={wa} target="_blank" rel="noopener noreferrer">{t("footer.whatsapp")}</a> : <span className="mz-dim">{t("footer.pending")}</span>}
            {email && <><br /><a href={`mailto:${email}`}>{email}</a></>}
          </p>
        </div>
        <div>
          <div className="mz-dim">{t("mz.f.now")}</div>
          <p className="mz-cnt">{t("mz.f.listed", { n: count })}<br />{t("mz.f.verified", { n: 0 })}<br />{t("mz.f.welcome")}</p>
        </div>
      </div>
      <div className="mz-mark2" aria-hidden="true" dir="ltr">MZG</div>
      <div className="mz-bar mz-mono">
        <span>{t("footer.legal", { year: new Date().getFullYear() })}</span>
        <Link href="/about">{t("mz.f.about")}</Link>
        <Link href="/contact">{t("mz.f.contact")}</Link>
        <Link href="/privacy">{t("mz.f.privacy")}</Link>
        <span>{t("mz.f.noads")}</span>
      </div>
    </footer>
  );
}
