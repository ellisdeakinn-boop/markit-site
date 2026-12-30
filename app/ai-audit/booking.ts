// The "AI Audit Call" calendar in Markit's GHL sub-account (30 minutes,
// weekdays 9 to 5 Arizona time, booked up to 3 days out). GHL workflow
// "AI Audit 3 | Booked" fires on bookings in this calendar.
export const AUDIT_CALENDAR_ID = "zmxLJz463s3zzeRwacP9";
export const AUDIT_CALENDAR_WIDGET = `https://api.leadconnectorhq.com/widget/booking/${AUDIT_CALENDAR_ID}`;

type Who = { firstName?: string; email?: string; phone?: string };

function prefill(w: Who): string {
  const q = new URLSearchParams();
  if (w.firstName) q.set("first_name", w.firstName);
  if (w.email) q.set("email", w.email);
  if (w.phone) q.set("phone", w.phone);
  const s = q.toString();
  return s ? `?${s}` : "";
}

/** The GHL widget, with the visitor's details filled in. */
export function widgetUrl(w: Who): string {
  return AUDIT_CALENDAR_WIDGET + prefill(w);
}

/** The branded booking page the follow-up emails link to. */
export function bookingLink(w: Who): string {
  return "https://markiting.agency/ai-audit/book" + prefill(w);
}
