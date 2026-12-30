"use client";

import Script from "next/script";
import { widgetUrl } from "./booking";

/** The GHL calendar embed. GHL's form_embed script grows the frame to fit. */
export default function BookingWidget({ firstName, email, phone }: { firstName?: string; email?: string; phone?: string }) {
  return (
    <div className="mx-auto w-full max-w-[720px] overflow-hidden rounded-3xl bg-white">
      <iframe
        src={widgetUrl({ firstName, email, phone })}
        title="Pick a time for your AI audit call"
        id="ai-audit-booking"
        scrolling="no"
        className="block min-h-[720px] w-full border-0"
      />
      <Script src="https://link.msgsndr.com/js/form_embed.js" strategy="afterInteractive" />
    </div>
  );
}
