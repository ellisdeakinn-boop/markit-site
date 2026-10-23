import "server-only";

// Server-to-server client for the Markit hub's prospect/booking APIs.
// Authed with the shared INTAKE_SECRET; never runs in the browser.

export interface Prospect {
  precallToken: string | null;
  name: string;
  firstName: string;
  businessName: string;
  email: string | null;
  niche: string | null;
  stage: string;
  completed: boolean;
  callAt: string | null;
  answers: Record<string, unknown>;
}

function hubConfig(): { base: string; secret: string } | null {
  const base = process.env.MARKIT_HUB_URL;
  const secret = process.env.INTAKE_SECRET;
  if (!base || !secret) return null;
  return { base: base.replace(/\/$/, ""), secret };
}

async function fetchProspect(path: string): Promise<Prospect | null> {
  const cfg = hubConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(`${cfg.base}${path}`, {
      headers: { "x-intake-secret": cfg.secret },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { ok: boolean; prospect?: Prospect };
    return data.ok && data.prospect ? data.prospect : null;
  } catch (err) {
    console.error("[hub] prospect lookup failed:", err);
    return null;
  }
}

export function getProspectByToken(token: string): Promise<Prospect | null> {
  return fetchProspect(`/api/prospect/${encodeURIComponent(token)}`);
}

export function getProspectByEmail(email: string): Promise<Prospect | null> {
  return fetchProspect(`/api/prospect?email=${encodeURIComponent(email)}`);
}

// Pushes a parsed Calendly booking into the hub. Returns the canonical
// precall token (the hub keeps an existing one on rebooking).
export async function pushBooking(payload: {
  email: string;
  name: string;
  callAt: string | null;
  niche: string | null;
  precallToken: string;
  inviteeUri: string | null;
  rescheduleUrl: string | null;
  cancelUrl: string | null;
  answers: Record<string, unknown>;
}): Promise<{ clientId: string; precallToken: string } | null> {
  const cfg = hubConfig();
  if (!cfg) return null;
  try {
    const res = await fetch(`${cfg.base}/api/booking`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-intake-secret": cfg.secret,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      console.error("[hub] booking push failed:", res.status, await res.text());
      return null;
    }
    const data = (await res.json()) as {
      ok: boolean;
      clientId?: string;
      precallToken?: string;
    };
    return data.ok && data.clientId && data.precallToken
      ? { clientId: data.clientId, precallToken: data.precallToken }
      : null;
  } catch (err) {
    console.error("[hub] booking push failed:", err);
    return null;
  }
}

// Advisor funnel events (/advisors). The hub stores the lead and posts to
// Discord. Never throws; returns false on failure so callers can decide
// whether to retry (the Calendly webhook does, the application route doesn't).
export async function pushAdvisorEvent(event: {
  type: "application" | "booking" | "cancel";
  email: string;
  [key: string]: unknown;
}): Promise<boolean> {
  const cfg = hubConfig();
  if (!cfg) {
    console.error("[hub] MARKIT_HUB_URL / INTAKE_SECRET unset; advisor event dropped:", event.type);
    return false;
  }
  try {
    const res = await fetch(`${cfg.base}/api/advisor`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-intake-secret": cfg.secret },
      body: JSON.stringify(event),
    });
    if (!res.ok) {
      console.error("[hub] advisor event failed:", res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error("[hub] advisor event failed:", err);
    return false;
  }
}
