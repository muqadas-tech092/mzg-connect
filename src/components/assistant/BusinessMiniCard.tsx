import Image from "next/image";
import Link from "next/link";
import { track } from "@/lib/track";

export interface MiniCard {
  name: string;
  slug: string;
  category: string;
  address: string | null;
  logo: string | null;
  image: string | null;
  verified: boolean;
  profileUrl: string;
  whatsappUrl: string | null;
  distanceKm?: number;
}

interface Text {
  viewProfile: string;
  whatsapp: string;
  verified: string;
  away: string;
}

/** A real business from the database: photo, name, category, location, a Verified badge only when the record says so. */
export default function BusinessMiniCard({ c, ui, onNavigate }: { c: MiniCard; ui: Text; onNavigate: () => void }) {
  return (
    <li className="mz-mc">
      <div className="mz-mc-img">
        {c.image ? <Image src={c.image} alt="" fill sizes="320px" style={{ objectFit: "cover" }} /> : <span aria-hidden="true">{c.name[0]}</span>}
        <em>{c.category}</em>
        {c.logo && <i className="mz-mc-logo"><Image src={c.logo} alt="" width={36} height={36} style={{ objectFit: "contain", width: "auto", height: "auto", maxWidth: "100%", maxHeight: "100%" }} /></i>}
      </div>
      <div className="mz-mc-body">
        <b>
          {c.name}
          {c.verified && <span className="mz-mc-ver" title={ui.verified}>✓ {ui.verified}</span>}
        </b>
        {c.address && <small>📍 {c.address}{c.distanceKm !== undefined ? ` · ${c.distanceKm} ${ui.away}` : ""}</small>}
        <span className="mz-mc-act">
          <Link href={c.profileUrl} onClick={onNavigate}>{ui.viewProfile}</Link>
          {c.whatsappUrl && <a href={c.whatsappUrl} target="_blank" rel="noopener noreferrer" className="wa" onClick={() => track("whatsapp", c.slug)}>{ui.whatsapp}</a>}
        </span>
      </div>
    </li>
  );
}
