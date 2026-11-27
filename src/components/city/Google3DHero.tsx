"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { Loader } from "@googlemaps/js-api-loader";
import { hasCoords } from "@/lib/links";
import type { Business } from "@/lib/types";

// Approximate centre of Muzaffargarh, used only as the camera start point (not a business location).
const CITY = { lat: 30.0693795, lng: 71.1941885 };

export interface Hero3DHandle {
  zoom: (factor: number) => void;
}

interface Props {
  businesses: Business[];
  reducedMotion: boolean;
  onSelect: (id: string) => void;
  onError: () => void;
}

/**
 * Google Photorealistic 3D Maps (Map3DElement). Requires the Maps JavaScript API key
 * with "Map Tiles API" / Photorealistic 3D enabled. Coverage of Muzaffargarh depends on Google;
 * if the tiles fail to load, onError() switches the hero to its static fallback.
 */
const Google3DHero = forwardRef<Hero3DHandle, Props>(function Google3DHero({ businesses, reducedMotion, onSelect, onError }, ref) {
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const rangeRef = useRef(1800);

  useImperativeHandle(ref, () => ({
    zoom(factor) {
      const m = mapRef.current;
      if (!m) return;
      rangeRef.current = Math.min(6000, Math.max(300, rangeRef.current * factor));
      try {
        m.flyCameraTo({ endCamera: { center: m.center, range: rangeRef.current, tilt: m.tilt ?? 60, heading: m.heading ?? 0 }, durationMillis: 800 });
      } catch {
        m.range = rangeRef.current;
      }
    },
  }));

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (!apiKey || !host.current) { onError(); return; }
    let cancelled = false;
    const loader = new Loader({ apiKey, version: "beta" });

    (async () => {
      try {
        const lib: any = await loader.importLibrary("maps3d" as any);
        if (cancelled || !host.current) return;
        const { Map3DElement, Marker3DInteractiveElement } = lib;

        const located = businesses.filter(hasCoords);
        const center = located.length
          ? { lat: located.reduce((s, b) => s + b.lat, 0) / located.length, lng: located.reduce((s, b) => s + b.lng, 0) / located.length }
          : CITY;

        const map = new Map3DElement({
          center: { ...center, altitude: 0 },
          range: rangeRef.current,
          tilt: 62,
          heading: 20,
          mode: "HYBRID",
        });
        map.style.cssText = "position:absolute;inset:0;width:100%;height:100%";
        host.current.appendChild(map);
        mapRef.current = map;

        located.forEach((b) => {
          const marker = new Marker3DInteractiveElement({
            position: { lat: b.lat, lng: b.lng, altitude: 20 },
            altitudeMode: "RELATIVE_TO_GROUND",
            label: b.name,
            extruded: true,
          });
          marker.addEventListener("gmp-click", () => onSelect(b.id));
          map.append(marker);
        });

        // Slow cinematic orbit around the city. Skipped for reduced motion.
        if (!reducedMotion) {
          const start = () => {
            try {
              map.flyCameraAround({ camera: { center: { ...center, altitude: 0 }, range: rangeRef.current, tilt: 62, heading: 20 }, durationMillis: 90000, rounds: 1 });
            } catch { /* older runtime: stay static */ }
          };
          map.addEventListener("gmp-steadystate", start, { once: true });
        }
        map.addEventListener("gmp-error", () => !cancelled && onError());
      } catch (e) {
        console.error("Google 3D map failed", e);
        if (!cancelled) onError();
      }
    })();

    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businesses, reducedMotion]);

  return <div ref={host} className="absolute inset-0" role="img" aria-label="Photorealistic 3D map of Muzaffargarh with business markers" />;
});

export default Google3DHero;
