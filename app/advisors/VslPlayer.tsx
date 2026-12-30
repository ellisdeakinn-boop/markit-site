"use client";

import { useEffect, useRef } from "react";
import { track } from "@vercel/analytics";
import { track as pixelTrack } from "./pixel";
import WistiaPlayer from "./WistiaPlayer";

// The VSL, hosted on Wistia. To swap the video, change the media ID.
const VSL_ID = "hzn9aaummf";

// Watch milestones, by share of the video actually watched (Wistia's
// percentWatched, so skipping ahead doesn't count). Sent once per visit as
// "VSL watch" in Vercel Analytics, next to the "Application step" events.
const MILESTONES = [10, 25, 50, 75, 90];

type Player = HTMLElement & { percentWatched?: number };

export default function VslPlayer() {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current?.querySelector<Player>("wistia-player");
    if (!el) return;
    const sent = new Set<string>();
    const send = (point: string) => {
      if (sent.has(point)) return;
      sent.add(point);
      track("VSL watch", { point });
      // Meta sees the play and the halfway mark too (custom events).
      if (point === "00 play") pixelTrack("VSLPlay", true);
      if (point === "50%") pixelTrack("VSLHalf", true);
    };
    const onPlay = () => send("00 play");
    const onTime = () => {
      const pct = (el.percentWatched ?? 0) * 100;
      for (const m of MILESTONES) if (pct >= m) send(`${String(m).padStart(2, "0")}%`);
    };
    const onEnd = () => send("100% ended");
    el.addEventListener("play", onPlay);
    el.addEventListener("time-update", onTime);
    el.addEventListener("ended", onEnd);
    return () => {
      el.removeEventListener("play", onPlay);
      el.removeEventListener("time-update", onTime);
      el.removeEventListener("ended", onEnd);
    };
  }, []);

  return (
    <div ref={wrap} className="relative w-full aspect-video rounded-[10px] overflow-hidden bg-black">
      <WistiaPlayer id={VSL_ID} />
    </div>
  );
}
