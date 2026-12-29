// Videos for /advisors/booked (the confirmation page), hosted on Wistia.
// Each `wistia` value is the media ID from the video's Wistia link. A video
// without one is hidden, so the page stays clean while the rest are filmed.
//
// Scripts: Clients/markit/Copy/breakout-videos/financial-advisors-10-scripts.md
// in the vault. Order below is the page order from that doc.

export const CONFIRM_VIDEO_ID = "f82zb7k9t3";

export const BREAKOUTS: Array<{ title: string; wistia: string }> = [
  // Biggest worries first (2026-12-28).
  { title: "Is this compliant?", wistia: "wduweq6kpn" },
  { title: "How much does it cost?", wistia: "3idydqiirc" },
  { title: "What's the catch?", wistia: "fkdls48giu" },
  { title: "Are these leads shared?", wistia: "bb1tcq46sm" },
  { title: "Is it worth it?", wistia: "063ss890xk" },
  { title: "Are my clients on Facebook?", wistia: "nduzexxrrq" },
  { title: "How much time does this take?", wistia: "p050ity6nz" },
  { title: "What happens on our call", wistia: "hosw1lpmfa" },
  { title: "I'm not a camera person", wistia: "" },
  { title: "Tried ads before?", wistia: "" },
  { title: "What happens next?", wistia: "neeodvpspe" },
];
