"use client";

import { useEffect } from "react";
import { track as vercelTrack } from "@vercel/analytics";
import { track as pixelTrack } from "./pixel";

// Page-level drop-off tracking for /advisors, so we can see where cold ad
// traffic stops: how far people scroll, whether the video ever comes into view,
// and whether they click Apply. Each event is sent once per visit, to Vercel
// Analytics ("Funnel" event, break down by "step") and to the Meta pixel as a
// custom event, so Meta sees the same funnel the site does.
//
// The form's own steps ("Application step") and the video milestones
// ("VSL watch") are tracked in AdvisorApplication and VslPlayer.

const SCROLL_MARKS = [25, 50, 75, 100];

export default function FunnelTracking() {
  useEffect(() => {
    const sent = new Set<string>();
    const send = (step: string, pixelEvent?: string) => {
      if (sent.has(step)) return;
      sent.add(step);
      vercelTrack("Funnel", { step });
      if (pixelEvent) pixelTrack(pixelEvent, true);
    };

    // Scroll depth, as a share of the whole page.
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const pct = max <= 0 ? 100 : (window.scrollY / max) * 100;
      for (const m of SCROLL_MARKS) if (pct >= m - 1) send(`scroll ${m}%`);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    // The video player at least half on screen.
    let io: IntersectionObserver | undefined;
    const player = document.querySelector("wistia-player");
    if (player && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            send("video in view", "VideoInView");
            io?.disconnect();
          }
        },
        { threshold: 0.5 },
      );
      io.observe(player);
    }

    // Any Apply button (they're all links to #apply; ApplyModal opens the form).
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.('a[href="#apply"]')) send("apply click", "ApplyClick");
    };
    document.addEventListener("click", onClick);

    // Time on page before leaving, bucketed, so a bounce shows as a bounce.
    const start = Date.now();
    const onHide = () => {
      if (document.visibilityState !== "hidden") return;
      const s = (Date.now() - start) / 1000;
      const bucket = s < 10 ? "under 10s" : s < 30 ? "10-30s" : s < 60 ? "30-60s" : s < 180 ? "1-3 min" : "3 min+";
      send(`left after ${bucket}`);
    };
    document.addEventListener("visibilitychange", onHide);

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onHide);
      io?.disconnect();
    };
  }, []);

  return null;
}
