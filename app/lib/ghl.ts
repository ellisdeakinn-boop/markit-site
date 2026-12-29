import "server-only";

// Sends advisor leads into Markit's GoHighLevel sub-account. GHL runs the
// follow-up: the Advisor Sales pipeline and the "Advisor 1-8" workflows fire
// on the tags set here, and the emails read the fields set here.
//
// Every value an email shows is worked out here, so the GHL emails only merge
// {{contact.x}}. Never throws: GHL being down must never break an application
// or a booking.
//
// Env: GHL_API_KEY_MARKIT (private integration token), GHL_LOCATION_ID_MARKIT.

import BLOCKS from "./advisor-source-blocks.json";

const BASE = "https://services.leadconnectorhq.com";
const ASSETS = "https://markiting.agency/brand/advisor-emails";
const FALLBACK_TZ = "America/Phoenix";

type Fields = Record<string, string | undefined>;

function config(): { key: string; location: string } | null {
  const key = process.env.GHL_API_KEY_MARKIT;
  const location = process.env.GHL_LOCATION_ID_MARKIT;
  return key && location ? { key, location } : null;
}

async function ghl(method: string, path: string, body?: unknown): Promise<Response | null> {
  const cfg = config();
  if (!cfg) return null;
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${cfg.key}`,
        Version: "2021-07-28",
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
    if (res.status !== 429) return res;
    await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
  }
  return null;
}

/**
 * Creates or updates the contact (matched on email), writes the fields, then
 * changes tags. Tags go last, because adding a tag starts a workflow and the
 * workflow's emails need the fields already in place.
 */
export async function syncAdvisorContact(c: {
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  companyName?: string;
  website?: string;
  /** IANA zone (America/Chicago). The workflows send in the lead's own hours. */
  timezone?: string;
  /** Lead source shown in GHL. Defaults to the advisors page. */
  source?: string;
  fields: Fields;
  removeTags?: string[];
  addTags?: string[];
}): Promise<boolean> {
  const cfg = config();
  if (!cfg) {
    console.error("[ghl] GHL_API_KEY_MARKIT / GHL_LOCATION_ID_MARKIT unset; contact not sent:", c.addTags);
    return false;
  }
  try {
    const customFields = Object.entries(c.fields)
      .filter(([, v]) => v !== undefined)
      .map(([key, field_value]) => ({ key, field_value }));
    const contact = Object.fromEntries(
      Object.entries({
        locationId: cfg.location,
        email: c.email,
        firstName: c.firstName,
        lastName: c.lastName,
        phone: c.phone,
        companyName: c.companyName,
        website: c.website,
        timezone: c.timezone ? safeTzOrEmpty(c.timezone) : undefined,
        source: c.source ?? "markiting.agency/advisors",
      }).filter(([, v]) => v),
    );
    const res = await ghl("POST", "/contacts/upsert", { ...contact, customFields });
    if (!res?.ok) {
      console.error("[ghl] upsert failed:", res?.status, res ? await res.text() : "no response");
      return false;
    }
    const id = ((await res.json()) as { contact?: { id?: string } }).contact?.id;
    if (!id) return false;

    if (c.removeTags?.length) {
      const r = await ghl("DELETE", `/contacts/${id}/tags`, { tags: c.removeTags });
      if (!r?.ok) console.error("[ghl] tag removal failed:", r?.status);
    }
    if (c.addTags?.length) {
      const r = await ghl("POST", `/contacts/${id}/tags`, { tags: c.addTags });
      if (!r?.ok) {
        console.error("[ghl] tagging failed:", r?.status, r ? await r.text() : "");
        return false;
      }
    }
    return true;
  } catch (err) {
    console.error("[ghl] sync failed:", err);
    return false;
  }
}

/** A valid IANA zone, or "" so GHL keeps whatever it has. */
function safeTzOrEmpty(tz: string): string {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return tz;
  } catch {
    return "";
  }
}

let fieldKeys: Promise<Record<string, string>> | null = null;

/** Custom field ID -> key ("meta_fbp"), read once per server instance. */
async function customFieldKeys(location: string): Promise<Record<string, string>> {
  fieldKeys ??= (async () => {
    const res = await ghl("GET", `/locations/${location}/customFields?model=contact`);
    if (!res?.ok) {
      fieldKeys = null;
      return {};
    }
    const data = (await res.json()) as { customFields?: Array<{ id: string; fieldKey?: string }> };
    return Object.fromEntries(
      (data.customFields ?? []).map((f) => [f.id, (f.fieldKey ?? "").replace(/^contact\./, "")]),
    );
  })();
  return fieldKeys;
}

export type AdvisorContact = {
  tags: string[];
  firstName: string;
  lastName: string;
  phone: string;
  city: string;
  fields: Record<string, string>;
};

/** The contact as GHL holds it, by email. Null when missing or GHL is down. */
export async function findAdvisorContact(email: string): Promise<AdvisorContact | null> {
  const cfg = config();
  if (!cfg) return null;
  try {
    const res = await ghl(
      "GET",
      `/contacts/search/duplicate?locationId=${cfg.location}&email=${encodeURIComponent(email)}`,
    );
    if (!res?.ok) return null;
    const c = ((await res.json()) as {
      contact?: {
        tags?: string[];
        firstName?: string;
        lastName?: string;
        phone?: string;
        city?: string;
        customFields?: Array<{ id: string; value?: unknown }>;
      } | null;
    }).contact;
    if (!c) return null;
    const keys = await customFieldKeys(cfg.location);
    const fields: Record<string, string> = {};
    for (const f of c.customFields ?? []) {
      if (keys[f.id] && typeof f.value === "string") fields[keys[f.id]] = f.value;
    }
    return {
      tags: c.tags ?? [],
      firstName: c.firstName ?? "",
      lastName: c.lastName ?? "",
      phone: c.phone ?? "",
      city: c.city ?? "",
      fields,
    };
  } catch (err) {
    console.error("[ghl] contact lookup failed:", err);
    return null;
  }
}

// ---------- Values for the application ----------

const SOURCE_SHORT: Record<string, string> = {
  "Referrals from existing clients": "referrals",
  "Introductions from CPAs, attorneys or other professionals": "introductions",
  "Seminars or events": "seminars",
  "Leads we buy": "bought leads",
  "Online ads we already run": "online ads",
  "A mix of these": "a mix",
};

/** The picture of the exact ad they clicked, from the ad's name in Ads Manager. */
export function adPicture(adName: string | undefined): string {
  const m = adName?.match(/^Batch 1 \| (Ad|Image|Motion) ([1-8]) \|/);
  return m ? `${ASSETS}/${m[1].toLowerCase()}-${m[2]}.jpg` : "";
}

export function applicationFields(a: {
  source: string;
  minimum: string;
  goal: string;
  filming: string;
}): Fields {
  const blocks = BLOCKS as Record<string, string>;
  return {
    source_short: SOURCE_SHORT[a.source] ?? "",
    // The email puts this inside a <div>, so paragraphs become line breaks.
    source_block: (blocks[a.source] ?? "").split(/\n\n+/).join("<br><br>"),
    goal_short: a.goal ? `${a.goal.charAt(0).toLowerCase()}${a.goal.slice(1)} new clients` : "",
    minimum_short: a.minimum,
    filming_place: a.filming === "No" ? "" : "at your office",
  };
}

// ---------- Values for the booking ----------

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

export function safeTz(tz: string | null | undefined): string {
  if (!tz) return FALLBACK_TZ;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return tz;
  } catch {
    return FALLBACK_TZ;
  }
}

function parts(ms: number, tz: string) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
      .formatToParts(new Date(ms))
      .map((x) => [x.type, Number(x.value)]),
  );
  return p as Record<"year" | "month" | "day" | "hour" | "minute" | "second", number>;
}

const offset = (ms: number, tz: string) => {
  const p = parts(ms, tz);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
};

function localTime(from: number, days: number, hour: number, minute: number, tz: string): number {
  const p = parts(from, tz);
  const wall = Date.UTC(p.year, p.month - 1, p.day + days, hour, minute);
  return wall - offset(wall - offset(wall, tz), tz);
}

/**
 * Which of pre-call Emails 2-7 fit before the call, as "2,3,4". The GHL
 * workflow only sends an email whose number is in this list. Same rule as the
 * hub's schedule: a lesson must land at least 4 hours before the 2-hour reminder.
 */
export function precallEmails(bookedAt: number, callAt: number, tz: string): string {
  let second = bookedAt + 3 * HOUR;
  const h = parts(second, tz).hour;
  if (h >= 20) second = localTime(second, 1, 9, 0, tz);
  else if (h < 8) second = localTime(second, 0, 9, 0, tz);
  const lessons: Array<[string, number]> = [
    ["2", second],
    ["3", localTime(bookedAt, 1, 15, 0, tz)],
    ["4", localTime(bookedAt, 2, 9, 0, tz)],
    ["5", localTime(bookedAt, 2, 14, 30, tz)],
    ["6", localTime(bookedAt, 2, 18, 30, tz)],
    ["7", localTime(bookedAt, 3, 9, 0, tz)],
  ];
  const lastLesson = callAt - 2 * HOUR - 4 * HOUR;
  return lessons
    .filter(([, at]) => at <= lastLesson)
    .map(([n]) => n)
    .join(",");
}

export function bookingFields(b: {
  callAt: string;
  timezone: string | null;
  joinUrl: string | null;
  manageUrl: string | null;
  bookedAt?: number;
}): Fields {
  const when = new Date(b.callAt);
  if (Number.isNaN(when.getTime())) return {};
  const tz = safeTz(b.timezone);
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: tz, ...o }).format(when);
  const p = parts(when.getTime(), tz);
  const zone =
    new Intl.DateTimeFormat("en-US", { timeZone: tz, timeZoneName: "short" })
      .formatToParts(when)
      .find((x) => x.type === "timeZoneName")?.value ?? "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    call_day: fmt({ weekday: "long", month: "long", day: "numeric" }),
    call_time: fmt({ hour: "numeric", minute: "2-digit" }),
    call_timezone: zone,
    // Date only, for filtering in GHL. The waits read call_start_at.
    call_start: `${p.year}-${pad(p.month)}-${pad(p.day)}`,
    call_start_at: when.toISOString().replace(/\.\d{3}Z$/, "Z"),
    call_join_link: b.joinUrl ?? "",
    call_manage_link: b.manageUrl ?? "",
    precall_emails: precallEmails(b.bookedAt ?? Date.now(), when.getTime(), tz),
  };
}
