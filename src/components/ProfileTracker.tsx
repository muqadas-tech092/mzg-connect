"use client";

import { useEffect } from "react";
import { track, type TrackType } from "@/lib/track";

/**
 * On a business profile: counts one view per page load and one click for every element marked
 * `data-track="whatsapp|enquiry|call|directions"`. Only the business slug and the event type are sent.
 */
export default function ProfileTracker({ slug }: { slug: string }) {
  useEffect(() => {
    track("view", slug);
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.("[data-track]") as HTMLElement | null;
      const type = el?.dataset.track as TrackType | undefined;
      if (type) track(type, slug);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [slug]);
  return null;
}
