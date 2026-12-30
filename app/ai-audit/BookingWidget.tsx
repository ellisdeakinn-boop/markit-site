"use client";

import Script from "next/script";
import { AUDIT_CALENDAR_ID, widgetUrl } from "./booking";

/** The GHL calendar embed. GHL's form_embed script grows the frame to fit. */
export default function BookingWidget({ firstName, email, phone }: { firstName?: string; email?: string; phone?: string }) {
  return (
    // Times sit beside the dates once the frame is 760px or wider; narrower, GHL stacks them.
    <div className="aa-booking mx-auto w-full overflow-hidden rounded-3xl bg-white">
      <iframe
        src={widgetUrl({ firstName, email, phone })}
        title="Pick a time for your AI audit call"
        // GHL's own embed id format (calendar id + "_" + digits); its script tracks frames by it.
        id={AUDIT_CALENDAR_ID + "_1767052800000"}
        data-testid="ai-audit-booking"
        scrolling="no"
        className="block min-h-[720px] w-full border-0"
      />
      <Script src="https://link.msgsndr.com/js/form_embed.js" strategy="afterInteractive" />
    </div>
  );
}
