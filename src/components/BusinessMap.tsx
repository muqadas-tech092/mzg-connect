"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useT } from "./LangProvider";
import { Loader } from "@googlemaps/js-api-loader";
import { CATEGORIES } from "@/data/businesses";
import { directionsUrl, hasCoords } from "@/lib/links";
import type { Business } from "@/lib/types";

// Approximate centre of Muzaffargarh city, used ONLY as the initial map view.
// It is not a business location.
/** Muzaffargarh Main Bazar, taken from Google Maps. */
const CITY_CENTER = { lat: 30.0693795, lng: 71.1941885 };

interface Props {
  businesses: Business[];
  /** Show the "pick a business" selector (home page). */
  showSelector?: boolean;
  initialSelectedId?: string;
  zoom?: number;
  className?: string;
}

export default function BusinessMap({ businesses, showSelector, initialSelectedId, zoom = 13, className = "h-[420px]" }: Props) {
  const { t } = useT();
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || "DEMO_MAP_ID";
  const located = useMemo(() => businesses.filter(hasCoords), [businesses]);

  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const infoRef = useRef<google.maps.InfoWindow | null>(null);
  const markersRef = useRef<Map<string, google.maps.marker.AdvancedMarkerElement>>(new Map());
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [selected, setSelected] = useState(initialSelectedId ?? "");

  const openInfo = (b: Business) => {
    const map = mapRef.current, info = infoRef.current, marker = markersRef.current.get(b.id);
    if (!map || !info || !marker) return;
    const box = document.createElement("div");
    box.style.cssText = "font-family:system-ui,sans-serif;max-width:220px;color:#2B1A1F";
    const h = document.createElement("strong");
    h.textContent = b.name;
    h.style.cssText = "display:block;color:#3A0F1E;font-size:14px";
    const a = document.createElement("div");
    a.textContent = b.address || t("card.addrTbd");
    a.style.cssText = "margin:4px 0 8px;font-size:12px";
    box.append(h, a);
    const dir = directionsUrl(b);
    if (dir) {
      const l = document.createElement("a");
      l.href = dir; l.target = "_blank"; l.rel = "noopener noreferrer"; l.textContent = t("biz.directions");
      l.style.cssText = "color:#9A430F;font-weight:600;font-size:12px;margin-inline-end:10px";
      box.append(l);
    }
    const p = document.createElement("a");
    p.href = `/businesses/${b.slug}`; p.textContent = t("card.profile");
    p.style.cssText = "color:#3A0F1E;font-weight:600;font-size:12px";
    box.append(p);
    info.setContent(box);
    info.open({ map, anchor: marker });
  };

  // Load the map once.
  useEffect(() => {
    if (!apiKey || !ref.current || located.length === 0) return;
    let cancelled = false;
    setStatus("loading");
    const loader = new Loader({ apiKey, version: "weekly" });
    (async () => {
      try {
        const [{ Map, InfoWindow }, { AdvancedMarkerElement }] = await Promise.all([
          loader.importLibrary("maps"),
          loader.importLibrary("marker"),
        ]);
        if (cancelled || !ref.current) return;
        const map = new Map(ref.current, {
          center: located.length === 1 ? { lat: located[0].lat, lng: located[0].lng } : CITY_CENTER,
          zoom,
          mapId,
          zoomControl: true,
          fullscreenControl: true,
          streetViewControl: false,
          mapTypeControl: false,
        });
        mapRef.current = map;
        infoRef.current = new InfoWindow();

        const bounds = new google.maps.LatLngBounds();
        located.forEach((b, i) => {
          const cat = CATEGORIES.find((c) => c.id === b.category);
          const pin = document.createElement("div");
          pin.textContent = String(i + 1);
          pin.setAttribute("aria-hidden", "true");
          pin.style.cssText = `width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${cat?.color ?? "#3A0F1E"};border:2px solid #FBF3E4;box-shadow:0 2px 6px rgba(0,0,0,.35);display:grid;place-items:center;color:#fff;font:700 12px system-ui`;
          const marker = new AdvancedMarkerElement({ map, position: { lat: b.lat, lng: b.lng }, content: pin, title: b.name });
          marker.addListener("gmp-click", () => { setSelected(b.id); openInfo(b); });
          markersRef.current.set(b.id, marker);
          bounds.extend({ lat: b.lat, lng: b.lng });
        });
        if (located.length > 1) map.fitBounds(bounds, 60);
        setStatus("ready");
      } catch (e) {
        console.error("Google Maps failed to load", e);
        if (!cancelled) setStatus("error");
      }
    })();
    return () => { cancelled = true; markersRef.current.forEach((m) => (m.map = null)); markersRef.current.clear(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiKey, mapId, located, zoom]);

  // React to selector changes.
  useEffect(() => {
    if (status !== "ready" || !selected) return;
    const b = located.find((x) => x.id === selected);
    if (!b || !mapRef.current) return;
    mapRef.current.panTo({ lat: b.lat, lng: b.lng });
    if (located.length > 1) mapRef.current.setZoom(16);
    openInfo(b);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, status]);

  const fallbackReason = !apiKey
    ? t("map.noKey")
    : located.length === 0
      ? t("map.noCoords")
      : status === "error"
        ? t("map.failed")
        : null;

  return (
    <div>
      {showSelector && (
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <label htmlFor="map-biz" className="text-sm font-semibold text-teal">{t("map.showOn")}</label>
          <select
            id="map-biz"
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            disabled={located.length === 0}
            className="rounded-full border border-teal/20 bg-white px-4 py-2 text-sm disabled:opacity-50"
          >
            <option value="">{t("map.all")}</option>
            {located.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
      )}

      {fallbackReason ? (
        <div className={`${className} grid place-items-center rounded-2xl border border-dashed border-teal/30 bg-sand/60 p-6 text-center`} role="status">
          <div>
            <p className="font-display text-xl text-teal">{t("map.unavailable")}</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-charcoal/70">{fallbackReason}</p>
            <ul className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
              {businesses.map((b) => {
                const d = directionsUrl(b);
                return d ? <li key={b.id}><a className="rounded-full bg-white px-3 py-1 text-teal ring-1 ring-teal/15" href={d} target="_blank" rel="noopener noreferrer">{t("map.directionsLink", { name: b.name })}</a></li> : null;
              })}
            </ul>
          </div>
        </div>
      ) : (
        <div className={`relative ${className} overflow-hidden rounded-2xl shadow-card`}>
          <div ref={ref} className="h-full w-full" role="application" aria-label={t("map.aria")} />
          {status !== "ready" && <div className="absolute inset-0 grid place-items-center bg-sand/70 text-sm text-teal">{t("map.loading")}</div>}
        </div>
      )}
    </div>
  );
}
