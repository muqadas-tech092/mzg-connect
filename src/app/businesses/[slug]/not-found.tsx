import Link from "next/link";
import { getT } from "@/lib/i18n-server";

export default async function NotFound() {
  const { t } = await getT();
  return (
    <section className="mz-on-ink" style={{ background: "var(--ink)", minHeight: "80svh", padding: "170px var(--pad) 100px" }}>
      <h1 className="mz-serif" style={{ fontSize: "clamp(48px,8vw,120px)" }}>{t("biz.notFound")}</h1>
      <p style={{ marginTop: 16, color: "#c9c0ae", fontSize: 20 }}>{t("biz.notFoundBody")}</p>
      <div className="mz-btnrow"><Link href="/businesses" className="mz-btn p">{t("biz.browseAll")}</Link></div>
    </section>
  );
}
