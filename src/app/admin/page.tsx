import type { Metadata } from "next";
import { connectDB, hasDatabase } from "@/lib/db";
import { ListingRequestModel } from "@/lib/models/ListingRequest";
import { EventCounterModel } from "@/lib/models/EventCounter";
import { CATEGORIES } from "@/data/businesses";
import { whatsappUrl } from "@/lib/links";
import { isAdmin, login, logout, setStatus } from "./actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

type Req = {
  _id: { toString(): string };
  businessName: string; ownerName: string; category: string; whatsapp: string; phone?: string; address?: string; mapUrl?: string;
  description?: string; services?: string[]; facebook?: string; instagram?: string; status: string; createdAt: Date;
};

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ e?: string; s?: string }> }) {
  const sp = await searchParams;
  const shell = (body: React.ReactNode) => (
    <section className="mz-on-ink" style={{ background: "var(--ink)", minHeight: "88svh", padding: "130px var(--pad) 80px" }}>{body}</section>
  );

  if (!process.env.ADMIN_SECRET) {
    return shell(<p className="mz-mono">Admin is off. Set ADMIN_SECRET in the environment to turn it on.</p>);
  }
  if (!(await isAdmin())) {
    return shell(
      <form action={login} style={{ maxWidth: 360, display: "grid", gap: 14 }}>
        <p className="mz-mono mz-dim">Admin</p>
        <input name="secret" type="password" autoComplete="current-password" placeholder="Admin password" required style={{ padding: 14, borderRadius: 10, border: "1px solid var(--line-d)", background: "transparent", color: "var(--paper)" }} />
        {sp.e && <p className="mz-mono" style={{ color: "#e0a07a" }}>Wrong password.</p>}
        <button className="mz-btn p" type="submit">Enter</button>
      </form>,
    );
  }
  if (!hasDatabase()) return shell(<p className="mz-mono">MONGODB_URI is not set, so there are no requests to show.</p>);

  const filter = sp.s === "approved" || sp.s === "rejected" || sp.s === "pending" ? sp.s : "all";
  await connectDB();
  const rows = (await ListingRequestModel.find(filter === "all" ? {} : { status: filter }).sort({ createdAt: -1 }).limit(200).lean()) as unknown as Req[];
  const catLabel = (id: string) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

  // anonymous counters of the last 30 days, per shop
  const since = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10);
  const agg = (await EventCounterModel.aggregate([
    { $match: { day: { $gte: since } } },
    { $group: { _id: { slug: "$slug", type: "$type" }, n: { $sum: "$count" } } },
  ])) as { _id: { slug: string; type: string }; n: number }[];
  const stats = new Map<string, Record<string, number>>();
  for (const a of agg) stats.set(a._id.slug, { ...(stats.get(a._id.slug) ?? {}), [a._id.type]: a.n });
  const statRows = [...stats.entries()].sort((x, y) => (y[1].view ?? 0) - (x[1].view ?? 0));

  return shell(
    <>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
        <h1 className="mz-serif" style={{ fontSize: 48 }}>Listing requests</h1>
        <form action={logout}><button className="mz-btn" type="submit" style={{ color: "var(--paper)", borderColor: "var(--paper)" }}>Log out</button></form>
      </div>
      <div style={{ overflowX: "auto", marginBottom: 30 }}>
        <p className="mz-mono mz-dim" style={{ margin: "14px 0 10px" }}>Profile activity, last 30 days (anonymous counts only)</p>
        {statRows.length === 0 ? (
          <p className="mz-mono mz-dim">No visits counted yet.</p>
        ) : (
          <table className="mz-mono" style={{ width: "100%", maxWidth: 760, borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left", color: "#8f877b" }}>
                <th style={{ padding: "6px 10px 6px 0" }}>Shop</th><th>Views</th><th>WhatsApp</th><th>Enquiries</th><th>Calls</th><th>Directions</th>
              </tr>
            </thead>
            <tbody>
              {statRows.map(([slug, s]) => (
                <tr key={slug} style={{ borderTop: "1px solid var(--line-d)" }}>
                  <td style={{ padding: "8px 10px 8px 0" }}>{slug}</td>
                  <td>{s.view ?? 0}</td><td>{s.whatsapp ?? 0}</td><td>{s.enquiry ?? 0}</td><td>{s.call ?? 0}</td><td>{s.directions ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <p className="mz-mono mz-dim" style={{ margin: "14px 0 22px", display: "flex", gap: 14, flexWrap: "wrap" }}>
        {["all", "pending", "approved", "rejected"].map((k) => (
          <a key={k} href={k === "all" ? "/admin" : `/admin?s=${k}`} style={{ textDecoration: filter === k ? "underline" : "none", color: filter === k ? "var(--paper)" : undefined }}>{k}</a>
        ))}
        <span>· {rows.length} shown</span>
      </p>
      {rows.length === 0 && <p className="mz-mono mz-dim">No requests.</p>}
      <div style={{ display: "grid", gap: 14 }}>
        {rows.map((r) => {
          const id = r._id.toString();
          const wa = whatsappUrl(r.whatsapp);
          return (
            <article key={id} style={{ border: "1px solid var(--line-d)", borderRadius: 14, padding: 18 }}>
              <p className="mz-mono mz-dim">{new Date(r.createdAt).toLocaleString("en-GB")} · {r.status}</p>
              <h2 className="mz-serif" style={{ fontSize: 30, marginTop: 6 }}>{r.businessName}</h2>
              <p className="mz-mono" style={{ marginTop: 6 }}>{catLabel(r.category)} · owner: {r.ownerName} · {r.whatsapp}{r.phone ? ` · ${r.phone}` : ""}</p>
              {r.address && <p style={{ marginTop: 8 }}>{r.address}</p>}
              {r.description && <p style={{ marginTop: 8, color: "#c9c0ae", whiteSpace: "pre-line" }}>{r.description}</p>}
              {r.services && r.services.length > 0 && <p className="mz-mono" style={{ marginTop: 8 }}>{r.services.join(" · ")}</p>}
              <p className="mz-mono" style={{ marginTop: 8, display: "flex", gap: 14, flexWrap: "wrap" }}>
                {r.mapUrl && <a href={r.mapUrl} target="_blank" rel="noopener noreferrer">map</a>}
                {r.facebook && <a href={r.facebook} target="_blank" rel="noopener noreferrer">facebook</a>}
                {r.instagram && <a href={r.instagram} target="_blank" rel="noopener noreferrer">instagram</a>}
                {wa && <a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp owner</a>}
              </p>
              <form action={setStatus} className="mz-btnrow" style={{ marginTop: 14 }}>
                <input type="hidden" name="id" value={id} />
                {(["approved", "rejected", "pending"] as const).filter((s) => s !== r.status).map((s) => (
                  <button key={s} className="mz-btn" name="status" value={s} type="submit" style={{ color: "var(--paper)", borderColor: "var(--paper)" }}>Mark {s}</button>
                ))}
              </form>
            </article>
          );
        })}
      </div>
    </>,
  );
}
