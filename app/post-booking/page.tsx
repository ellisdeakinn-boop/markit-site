import type { Metadata } from "next";
import { PBS_CONTENT } from "./content";
import { PBS_STYLES } from "./styles";

// Post-booking playbook: the SOP for the window between a booked call and the
// call itself. Written for a fitness offer sold on a call.
//
// Unlisted rather than secret, same handling as /done4u: it is handed over by
// link, not linked from anywhere on the site, and it stays out of the sitemap.
// noindex / nofollow because it is a one-to-one handover rather than a content
// asset for markiting.agency. To turn it into a public content piece, drop the
// robots block here and add the route to app/sitemap.ts.
//
// Rendered bare (no header, footer or sticky CTA) via BARE_ROUTES in
// app/components/ChromeGate.tsx.

export const metadata: Metadata = {
  title: "Post-Booking Playbook",
  description:
    "The three days between a booked call and the call itself: confirmation page, email sequence, text cadence, and no-show recovery.",
  robots: { index: false, follow: false },
};

export default function PostBookingPage() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: PBS_STYLES }} />
      <div className="pbs" dangerouslySetInnerHTML={{ __html: PBS_CONTENT }} />
    </>
  );
}
