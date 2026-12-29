// Calendly webhook receiver (invitee.created). The moment a call is booked:
//   1. verify Calendly's signature
//   2. parse the booking form answers (business blurb, website, revenue band,
//      bottleneck, services, phone)
//   3. AI-classify the niche from the blurb + website
//   4. push the prospect into the Markit hub (client shell at stage "booked",
//      personal precall token minted, Slack ping fires hub-side)
//   5. email the prospect their personal precall link now, and schedule a
//      reminder for the day before the call
//
// Required env:
//   CALENDLY_WEBHOOK_SIGNING_KEY  - from creating the webhook subscription.
//                                   Unset -> every request is rejected.
//   MARKIT_HUB_URL, INTAKE_SECRET - hub push (shared with /api/pre-call-form)
// Optional env:
//   ANTHROPIC_API_KEY             - niche classification (skipped without it)
//   RESEND_API_KEY                - prospect emails (skipped without it)
//   PRE_CALL_NOTIFY_FROM          - sender, shared with the snapshot email

import { createHmac, timingSafeEqual } from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";
import { Resend } from "resend";
import { pushBooking, pushAdvisorEvent } from "../../lib/hub";
import { syncAdvisorContact, bookingFields, findAdvisorContact } from "../../lib/ghl";
import { sendMetaEvents } from "../../lib/meta-capi";
import { scheduleEventId } from "../../advisors/meta-ids";

export const runtime = "nodejs";

const DEFAULT_FROM = "Markit <onboarding@resend.dev>";
const SIGNATURE_TOLERANCE_SECONDS = 300;

// --- Signature (Calendly-Webhook-Signature: t=<ts>,v1=<hmac>) ---

function verifySignature(header: string | null, rawBody: string, key: string): boolean {
  if (!header) return false;
  const parts = Object.fromEntries(
    header.split(",").map((p) => p.split("=", 2) as [string, string]),
  );
  const t = parts.t;
  const v1 = parts.v1;
  if (!t || !v1) return false;
  const age = Math.abs(Date.now() / 1000 - Number(t));
  if (!Number.isFinite(age) || age > SIGNATURE_TOLERANCE_SECONDS) return false;
  const expected = createHmac("sha256", key).update(`${t}.${rawBody}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(v1);
  return a.length === b.length && timingSafeEqual(a, b);
}

// --- Calendly payload parsing ---

type QA = { question: string; answer: string };

interface InviteeCreated {
  event: string;
  payload: {
    email?: string;
    name?: string;
    uri?: string;
    reschedule_url?: string;
    cancel_url?: string;
    questions_and_answers?: QA[];
    timezone?: string;
    scheduled_event?: {
      start_time?: string;
      event_type?: string;
      name?: string;
      location?: { join_url?: string };
    };
    // invitee.created after a reschedule carries the invitee it replaces.
    old_invitee?: string | null;
    // invitee.canceled: true when the cancel is half of a reschedule.
    rescheduled?: boolean;
    cancellation?: { reason?: string; canceler_type?: string };
  };
}

// The advisor funnel's Calendly event (markiting.agency/advisors). Its
// bookings go to the hub's advisor pipeline + Discord, never into the precall
// flow below (wrong questions, wrong emails for an advisor). Matched by event
// type URI when CALENDLY_ADVISOR_EVENT_TYPES is set, otherwise by event name.
function isAdvisorEvent(eventTypeUri: string | undefined, name: string | undefined): boolean {
  const uris = (process.env.CALENDLY_ADVISOR_EVENT_TYPES ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (uris.length) return Boolean(eventTypeUri && uris.includes(eventTypeUri));
  // Compare letters and digits only, so "Markit - Ad Services Discovery Call"
  // (the live event's name) matches "Markit ad services discovery call".
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const names = (process.env.CALENDLY_ADVISOR_EVENT_NAMES ?? "Markit ad services discovery call")
    .split(",")
    .map(norm)
    .filter(Boolean);
  return Boolean(name && names.includes(norm(name)));
}

// Only bookings on allowlisted event types run the automation. A webhook
// subscription can be org-scoped and fire for EVERY calendar in the org;
// without this gate a stranger booking an unrelated event type would get a
// Markit prospect shell and a Markit email (this happened on 2026-07-07).
// CALENDLY_EVENT_TYPES: comma-separated event type URIs. Unset = reject all.
function eventTypeAllowed(eventTypeUri: string | undefined): boolean {
  const allow = (process.env.CALENDLY_EVENT_TYPES ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (allow.length === 0) return false;
  return Boolean(eventTypeUri && allow.includes(eventTypeUri));
}

// Booking form questions matched loosely so minor Calendly edits don't break
// the mapping. Keys are what the hub and precall page read.
const QUESTION_MAP: Array<{ re: RegExp; key: string }> = [
  { re: /worked with a marketing agency/i, key: "worked_with_agency" },
  { re: /explain your business/i, key: "business_blurb" },
  { re: /link to your website/i, key: "website" },
  { re: /annual revenue/i, key: "revenue_band" },
  { re: /bottle ?neck/i, key: "bottleneck" },
  { re: /what service/i, key: "services" },
  { re: /phone/i, key: "phone" },
];

function parseAnswers(qa: QA[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const { question, answer } of qa) {
    const hit = QUESTION_MAP.find((m) => m.re.test(question));
    if (!hit) continue;
    if (hit.key === "services") {
      // Multi-select answers arrive newline-separated.
      out.services = answer
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
    } else {
      out[hit.key] = answer.trim();
    }
  }
  return out;
}

// --- Niche classification ---

const NICHES = [
  "dtc_ecom",
  "restaurant_hospitality",
  "local_service",
  "coach_consultant",
  "b2b_services",
  "other",
] as const;

async function classifyNiche(
  blurb: string,
  website: string,
  services: string[],
): Promise<string | null> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key || !blurb) return null;
  try {
    const client = new Anthropic({ apiKey: key });
    const message = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 200,
      system:
        "Classify a business into exactly one niche for a marketing agency's intake routing. Use the description as primary signal; the website and requested services are secondary.",
      tools: [
        {
          name: "classify",
          description: "The niche classification.",
          input_schema: {
            type: "object" as const,
            properties: {
              niche: { type: "string", enum: [...NICHES] },
            },
            required: ["niche"],
          },
        },
      ],
      tool_choice: { type: "tool", name: "classify" },
      messages: [
        {
          role: "user",
          content: `Business description: ${blurb}\nWebsite: ${website || "not given"}\nServices they want: ${services.join(", ") || "not given"}`,
        },
      ],
    });
    const block = message.content.find((b) => b.type === "tool_use");
    if (!block || block.type !== "tool_use") return null;
    const niche = (block.input as { niche?: string }).niche ?? null;
    return niche && (NICHES as readonly string[]).includes(niche) ? niche : null;
  } catch (err) {
    console.error("[calendly] niche classification failed:", err);
    return null;
  }
}

function precallToken(): string {
  return (
    crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "")
  );
}

// --- Prospect emails ---

function siteBase(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://markiting.agency").replace(/\/$/, "");
}

async function sendPrecallEmails(opts: {
  email: string;
  firstName: string;
  token: string;
  callAt: string | null;
}): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log("[calendly] RESEND_API_KEY unset; skipping prospect emails.");
    return;
  }
  const resend = new Resend(key);
  const from = process.env.PRE_CALL_NOTIFY_FROM || DEFAULT_FROM;
  const url = `${siteBase()}/precall/${opts.token}`;
  const first = opts.firstName || "Hey";

  const nowText = [
    `${first},`,
    "",
    "Good call booking. One thing before we talk.",
    "",
    "We built a short snapshot for your business. It skips everything you already told us at booking and takes about 8 minutes. The better your answers, the more specific we can be on the call about what we would actually do.",
    "",
    `Your link: ${url}`,
    "",
    "Ellis and Shema",
    "Markit",
  ].join("\n");

  try {
    await resend.emails.send({
      from,
      to: [opts.email],
      subject: "Before our call: your 8 minute snapshot",
      text: nowText,
    });
  } catch (err) {
    console.error("[calendly] precall email failed:", err);
  }

  // Reminder the day before the call. Fire-and-forget: if they already
  // submitted, the copy tells them to ignore it.
  if (!opts.callAt) return;
  const callTime = new Date(opts.callAt).getTime();
  const reminderAt = callTime - 24 * 60 * 60 * 1000;
  if (!Number.isFinite(callTime) || reminderAt < Date.now() + 60 * 60 * 1000) return;

  const reminderText = [
    `${first},`,
    "",
    "Quick one. Your call with Markit is tomorrow.",
    "",
    `If you have not filled in your snapshot yet, here it is: ${url}`,
    "",
    "Takes about 8 minutes and makes the call a lot sharper. Already done it? You're all set, ignore this.",
    "",
    "Ellis and Shema",
    "Markit",
  ].join("\n");

  try {
    await resend.emails.send({
      from,
      to: [opts.email],
      subject: "Your call is tomorrow. 8 minutes of prep.",
      text: reminderText,
      scheduledAt: new Date(reminderAt).toISOString(),
    });
  } catch (err) {
    console.error("[calendly] reminder schedule failed:", err);
  }
}

// --- Handler ---

export async function POST(req: Request) {
  const signingKey = process.env.CALENDLY_WEBHOOK_SIGNING_KEY;
  if (!signingKey) {
    console.error("[calendly] CALENDLY_WEBHOOK_SIGNING_KEY not set; rejecting.");
    return Response.json({ ok: false }, { status: 401 });
  }

  const rawBody = await req.text();
  const signature = req.headers.get("calendly-webhook-signature");
  if (!verifySignature(signature, rawBody, signingKey)) {
    return Response.json({ ok: false, error: "Bad signature." }, { status: 401 });
  }

  let event: InviteeCreated;
  try {
    event = JSON.parse(rawBody) as InviteeCreated;
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const p = event.payload ?? {};

  // Advisor funnel: bookings, reschedules and cancels all go to the hub.
  // A reschedule arrives as a cancel (rescheduled: true, ignored here) plus a
  // new booking that carries old_invitee.
  if (isAdvisorEvent(p.scheduled_event?.event_type, p.scheduled_event?.name)) {
    const email = (p.email ?? "").trim().toLowerCase();
    if (!email) return Response.json({ ok: true, skipped: "no email" });
    console.log("[calendly] advisor event:", event.event, p.scheduled_event?.event_type);
    let ok = true;
    // GHL: a new booking tags advisor-booked (starts the pre-call emails). A
    // reschedule tags advisor-rescheduled instead, whose workflow ends the old
    // run before restarting it, so the old call time never sends anything. A
    // cancel tags advisor-cancelled. GHL failures are logged, never retried:
    // the hub push below decides whether Calendly retries.
    const [first, ...rest] = (p.name ?? "").trim().split(/\s+/);
    if (event.event === "invitee.created" && p.scheduled_event?.start_time) {
      await syncAdvisorContact({
        email,
        firstName: first || undefined,
        lastName: rest.join(" ") || undefined,
        timezone: p.timezone ?? undefined,
        fields: bookingFields({
          callAt: p.scheduled_event.start_time,
          timezone: p.timezone ?? null,
          joinUrl: p.scheduled_event.location?.join_url ?? null,
          manageUrl: p.reschedule_url ?? null,
        }),
        removeTags: p.old_invitee
          ? ["advisor-booked", "advisor-precall", "advisor-cancelled"]
          : ["advisor-cancelled", "advisor-no-show"],
        addTags: [p.old_invitee ? "advisor-rescheduled" : "advisor-booked"],
      });
      // Conversions API Schedule: new bookings from fit applicants only, like
      // the pixel. Same event ID as the widget's browser event. The person's
      // browser details were saved on the contact when they applied.
      if (!p.old_invitee && p.uri) {
        const c = await findAdvisorContact(email);
        if (c?.tags.includes("advisor-fit")) {
          await sendMetaEvents([
            {
              name: "Schedule",
              eventId: scheduleEventId(p.uri),
              sourceUrl: c.fields.meta_page_url || "https://markiting.agency/advisors",
              user: {
                email,
                phone: c.phone,
                firstName: c.firstName,
                lastName: c.lastName,
                city: c.fields.office_city,
                ip: c.fields.meta_client_ip,
                userAgent: c.fields.meta_user_agent,
                fbp: c.fields.meta_fbp,
                fbc: c.fields.meta_fbc,
              },
            },
          ]);
        }
      }
    } else if (event.event === "invitee.canceled" && !p.rescheduled) {
      await syncAdvisorContact({
        email,
        fields: {},
        removeTags: ["advisor-booked", "advisor-precall"],
        addTags: ["advisor-cancelled"],
      });
    }
    if (event.event === "invitee.created") {
      ok = await pushAdvisorEvent({
        type: "booking",
        email,
        name: (p.name ?? "").trim(),
        callAt: p.scheduled_event?.start_time ?? null,
        inviteeUri: p.uri ?? null,
        rescheduleUrl: p.reschedule_url ?? null,
        cancelUrl: p.cancel_url ?? null,
        rescheduled: Boolean(p.old_invitee),
        timezone: p.timezone ?? null,
        joinUrl: p.scheduled_event?.location?.join_url ?? null,
      });
    } else if (event.event === "invitee.canceled" && !p.rescheduled) {
      ok = await pushAdvisorEvent({
        type: "cancel",
        email,
        name: (p.name ?? "").trim(),
        callAt: p.scheduled_event?.start_time ?? null,
        reason: p.cancellation?.reason ?? null,
      });
    }
    // Hub unreachable: fail so Calendly retries the delivery.
    return ok ? Response.json({ ok: true }) : Response.json({ ok: false }, { status: 502 });
  }

  // Only bookings; acknowledge everything else so Calendly does not retry.
  if (event.event !== "invitee.created") {
    return Response.json({ ok: true, skipped: event.event });
  }

  // Gate on the event type BEFORE doing anything with the invitee. Bookings
  // on other calendars in the org are acknowledged and ignored.
  if (!eventTypeAllowed(p.scheduled_event?.event_type)) {
    console.log(
      "[calendly] skipped non-allowlisted event type:",
      p.scheduled_event?.event_type,
      p.scheduled_event?.name,
    );
    return Response.json({ ok: true, skipped: "event type not allowlisted" });
  }

  const email = (p.email ?? "").trim().toLowerCase();
  const name = (p.name ?? "").trim();
  if (!email) {
    return Response.json({ ok: true, skipped: "no email" });
  }

  const answers = parseAnswers(p.questions_and_answers ?? []);
  const services = Array.isArray(answers.services) ? (answers.services as string[]) : [];
  const niche = await classifyNiche(
    String(answers.business_blurb ?? ""),
    String(answers.website ?? ""),
    services,
  );

  const result = await pushBooking({
    email,
    name,
    callAt: p.scheduled_event?.start_time ?? null,
    niche,
    precallToken: precallToken(),
    inviteeUri: p.uri ?? null,
    rescheduleUrl: p.reschedule_url ?? null,
    cancelUrl: p.cancel_url ?? null,
    answers,
  });

  if (!result) {
    // Hub unreachable: report failure so Calendly retries the delivery.
    return Response.json({ ok: false, error: "Hub push failed." }, { status: 502 });
  }

  await sendPrecallEmails({
    email,
    firstName: name.split(" ")[0] ?? "",
    token: result.precallToken,
    callAt: p.scheduled_event?.start_time ?? null,
  });

  return Response.json({ ok: true });
}
