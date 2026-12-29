import "server-only";
import { createHash } from "node:crypto";

// Meta Conversions API for the advisor funnel (dataset "Markit VSL Funnel").
// Every server event carries the same event ID as its browser pixel event, so
// Meta keeps one and drops the other (dedup on event_name + event_id, 48h).
//
// Env: META_CAPI_TOKEN (dataset access token from Events Manager). Unset ->
// every call is a logged no-op, so the funnel works without it.
// Optional: META_DATASET_ID (defaults to the pixel ID), META_CAPI_TEST_CODE
// (routes events to Events Manager > Test events), META_GRAPH_VERSION.
// Never throws: Meta being down must never break an application or a booking.

const DEFAULT_DATASET = "3177631509294587";

export type MetaUser = {
  email?: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
  city?: string;
  ip?: string;
  userAgent?: string;
  fbp?: string;
  fbc?: string;
};

export type MetaEvent = {
  name: string;
  eventId: string;
  sourceUrl?: string;
  time?: number; // unix seconds
  user: MetaUser;
};

const sha = (v: string) => createHash("sha256").update(v).digest("hex");
const norm = (v?: string) => (v ?? "").trim().toLowerCase();

function phoneDigits(raw?: string): string {
  const d = (raw ?? "").replace(/\D/g, "");
  if (d.length === 10) return `1${d}`; // US numbers without the country code
  return d;
}

function userData(u: MetaUser): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const email = norm(u.email);
  if (email) {
    out.em = [sha(email)];
    out.external_id = [sha(email)];
  }
  const ph = phoneDigits(u.phone);
  if (ph) out.ph = [sha(ph)];
  const fn = norm(u.firstName);
  if (fn) out.fn = [sha(fn)];
  const ln = norm(u.lastName);
  if (ln) out.ln = [sha(ln)];
  const ct = norm(u.city).replace(/[^a-z]/g, "");
  if (ct) out.ct = [sha(ct)];
  if (u.ip) out.client_ip_address = u.ip;
  if (u.userAgent) out.client_user_agent = u.userAgent;
  if (u.fbp) out.fbp = u.fbp;
  if (u.fbc) out.fbc = u.fbc;
  return out;
}

export async function sendMetaEvents(events: MetaEvent[]): Promise<boolean> {
  const token = process.env.META_CAPI_TOKEN;
  if (!token) {
    console.log("[meta-capi] META_CAPI_TOKEN unset; skipped:", events.map((e) => e.name).join(", "));
    return false;
  }
  const dataset = process.env.META_DATASET_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID || DEFAULT_DATASET;
  const version = process.env.META_GRAPH_VERSION || "v27.0";
  const now = Math.floor(Date.now() / 1000);
  const body: Record<string, unknown> = {
    data: events.map((e) => ({
      event_name: e.name,
      event_time: e.time ?? now,
      event_id: e.eventId,
      action_source: "website",
      ...(e.sourceUrl ? { event_source_url: e.sourceUrl } : {}),
      user_data: userData(e.user),
    })),
  };
  if (process.env.META_CAPI_TEST_CODE) body.test_event_code = process.env.META_CAPI_TEST_CODE;
  try {
    const res = await fetch(
      `https://graph.facebook.com/${version}/${dataset}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
      },
    );
    if (!res.ok) {
      console.error("[meta-capi] send failed:", res.status, (await res.text()).slice(0, 500));
      return false;
    }
    return true;
  } catch (err) {
    console.error("[meta-capi] send failed:", err);
    return false;
  }
}

/** The visitor's IP and browser, from the request that carried the application. */
export function requestClient(req: Request): { ip: string; userAgent: string } {
  const fwd = req.headers.get("x-forwarded-for") ?? "";
  const ip = (fwd.split(",")[0] || req.headers.get("x-real-ip") || "").trim();
  return { ip, userAgent: req.headers.get("user-agent") ?? "" };
}
