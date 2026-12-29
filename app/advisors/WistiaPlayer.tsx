import { createElement } from "react";
import Script from "next/script";

// The page's navy (--brand-blue in ./theme.ts), for the play button and controls.
const PLAYER_COLOR = "#13294b";

// One Wistia video. `id` is the media ID from the Wistia share link.
export default function WistiaPlayer({ id }: { id: string }) {
  return (
    <>
      <Script src="https://fast.wistia.com/player.js" strategy="afterInteractive" />
      <Script src={`https://fast.wistia.com/embed/${id}.js`} strategy="afterInteractive" type="module" />
      {/* Blurred still while the player loads. */}
      <style>{`wistia-player[media-id='${id}']:not(:defined){background:center/contain no-repeat url('https://fast.wistia.com/embed/medias/${id}/swatch');display:block;filter:blur(5px);padding-top:56.25%}`}</style>
      {createElement("wistia-player", {
        "media-id": id,
        aspect: "1.7777777777777777",
        "player-color": PLAYER_COLOR,
        // Overrides the gradient saved on the video in Wistia.
        "player-color-gradient": JSON.stringify({
          on: true,
          colors: [
            [PLAYER_COLOR, 0],
            [PLAYER_COLOR, 1],
          ],
        }),
      })}
    </>
  );
}
