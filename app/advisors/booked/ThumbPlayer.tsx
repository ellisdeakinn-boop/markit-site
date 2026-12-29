"use client";

import { useState } from "react";
import WistiaPlayer from "../WistiaPlayer";

// A Wistia video that shows a silent loop of its first 10 seconds until the
// visitor presses play, then starts the full video from the top with sound.
// The loop and its cover image live in /public/advisors.
export default function ThumbPlayer({
  id,
  loop,
  poster,
  title,
}: {
  id: string;
  loop: string;
  poster: string;
  title: string;
}) {
  const [started, setStarted] = useState(false);

  function start() {
    setStarted(true);
    const p = document.querySelector(`wistia-player[media-id='${id}']`) as
      | (HTMLElement & { muted: boolean; play: () => Promise<void> })
      | null;
    if (!p) return;
    // It hasn't played yet, so it starts at 0. Setting currentTime here
    // cancels the play call.
    p.muted = false;
    void p.play();
  }

  return (
    <div className="relative w-full aspect-video bg-black">
      <WistiaPlayer id={id} />
      {!started && (
        <button
          type="button"
          onClick={start}
          aria-label={`Play: ${title}`}
          className="group absolute inset-0 z-10 block w-full h-full cursor-pointer"
        >
          <video
            src={loop}
            poster={poster}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden
            className="absolute inset-0 w-full h-full object-cover"
          />
          <span
            aria-hidden
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex items-center justify-center w-[84px] h-[54px] sm:w-[125px] sm:h-[80px] rounded-[6px] bg-[#13294b]/90 text-white transition-colors group-hover:bg-[#13294b]"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6 sm:w-9 sm:h-9 fill-current translate-x-[2px]">
              <path d="M7 4.5v15l12-7.5z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
