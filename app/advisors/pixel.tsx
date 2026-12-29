"use client";

import { useEffect } from "react";

// Meta pixel for /advisors only. Loads when NEXT_PUBLIC_META_PIXEL_ID is set;
// until then every track() call is a silent no-op, so the page works without it.
//
// Per the Haynes application canon, only ideal-fit applicants fire
// QualifiedApplication and Schedule. "check" and "out" never reach the pixel.

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: unknown;
  queue?: unknown[];
  push?: unknown;
  loaded?: boolean;
  version?: string;
};
declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;

// eventId matches the server's Conversions API event, so Meta counts it once.
export function track(event: string, custom = false, eventId?: string) {
  if (typeof window === "undefined" || !window.fbq) return;
  if (eventId) window.fbq(custom ? "trackCustom" : "track", event, {}, { eventID: eventId });
  else window.fbq(custom ? "trackCustom" : "track", event);
}

function cookie(name: string): string {
  const m = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : "";
}

/** Meta's browser and click IDs, for the server events. fbc falls back to the ad click in the URL. */
export function metaBrowserIds(): { fbp: string; fbc: string } {
  if (typeof document === "undefined") return { fbp: "", fbc: "" };
  let fbc = cookie("_fbc");
  if (!fbc) {
    const clickId = new URLSearchParams(window.location.search).get("fbclid");
    if (clickId) fbc = `fb.1.${Date.now()}.${clickId}`;
  }
  return { fbp: cookie("_fbp"), fbc };
}

// view=false loads the pixel without page events (used on /advisors/booked).
export function MetaPixel({ view = true }: { view?: boolean }) {
  useEffect(() => {
    if (!PIXEL_ID || window.fbq) return;
    const queue: unknown[][] = [];
    const fbq = ((...args: unknown[]) => {
      if (fbq.callMethod) (fbq.callMethod as (...a: unknown[]) => void)(...args);
      else queue.push(args);
    }) as Fbq;
    // Same shape as Meta's official base-code stub, which fbevents.js expects.
    Object.assign(fbq, { queue, push: fbq, loaded: true, version: "2.0" });
    window.fbq = fbq;
    window._fbq = fbq;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(s);
    fbq("init", PIXEL_ID);
    fbq("track", "PageView");
    if (view) fbq("track", "ViewContent");
  }, [view]);
  return null;
}
