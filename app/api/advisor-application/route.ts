// Receives a financial-advisor application from /advisors and emails it to
// Ellis before the prospect picks a time (the "partial submit"), so a qualified
// firm that never books is still captured. Same Resend pattern as
// app/api/pre-call-form.
//
// The prospect's booking must never depend on this route: it always answers
// { ok: true } unless the request itself is malformed, and logs the full body
// when email isn't configured so nothing is lost.

import { Resend } from "resend";
import { QUESTIONS, answerText, checkReasons, type Answers } from "../../advisors/content";
import { AD_FIELDS, cleanAttribution } from "../../advisors/attribution";
import { precallRecipients, precallFrom } from "../../lib/notify";
import { pushAdvisorEvent } from "../../lib/hub";
import { syncAdvisorContact, applicationFields, adPicture } from "../../lib/ghl";
import { sendMetaEvents, requestClient } from "../../lib/meta-capi";
import { applicationEventIds } from "../../advisors/meta-ids";

export const runtime = "nodejs";

type Body = {
  answers?: Answers;
  route?: "fit" | "check" | "out";
  city?: string;
  contact?: Record<string, string>;
  attribution?: unknown;
  meta?: { eventId?: unknown; timezone?: unknown; pageUrl?: unknown; fbp?: unknown; fbc?: unknown };
};

const metaStr = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const answers: Answers = {};
  for (const q of QUESTIONS) {
    const v = body.answers?.[q.key];
    if (typeof v === "number" && v >= 0 && v < q.options.length) answers[q.key] = v;
  }
  // Revenue is only asked under $50M; ignore a stray answer otherwise.
  if (answers.aum !== 0) delete answers.revenue;
  const route = body.route === "fit" || body.route === "check" || body.route === "out" ? body.route : "check";
  const c = body.contact ?? {};
  const str = (k: string) => (typeof c[k] === "string" ? c[k].trim().slice(0, 300) : "");
  const name = `${str("first_name")} ${str("last_name")}`.trim() || "Unknown";
  const firm = str("firm") || "Unknown firm";
  const email = str("email");

  const ad = cleanAttribution(body.attribution);
  const adRows = AD_FIELDS.map(([key, label]): [string, string] => [label, ad[key] ?? ""]).filter(([, v]) => v);

  const tag =
    route === "fit" ? "[FIT]" : route === "out" ? "[OUT: too expensive]" : `[CHECK: ${checkReasons(answers).join(", ") || "review"}]`;

  const rows: Array<[string, string]> = [
    ["Route", tag],
    ["Name", name],
    ["Firm", firm],
    ["Website", str("website")],
    ["Email", email],
    ["Mobile", str("phone")],
    ["Office city", typeof body.city === "string" ? body.city.trim().slice(0, 120) : ""],
    ...QUESTIONS.map((q): [string, string] => [q.q, answerText(answers, q.key)]),
    ...adRows,
  ];
  const visible = rows.filter(([, v]) => v);

  // CRM + Discord (hub). Runs alongside the email; neither blocks booking.
  const hubPush = email
    ? pushAdvisorEvent({
        type: "application",
        email,
        route,
        city: typeof body.city === "string" ? body.city.trim().slice(0, 120) : "",
        contact: Object.fromEntries(
          ["first_name", "last_name", "firm", "website", "email", "phone"].map((k) => [k, str(k)]),
        ),
        answers: Object.fromEntries(
          // The hub shows every answer it is given, so the ad travels with them.
          [...QUESTIONS.map((q) => [q.q, answerText(answers, q.key)]).filter(([, v]) => v), ...adRows],
        ),
      })
    : Promise.resolve(false);

  // Meta: browser IDs + the visitor's IP and browser. Saved on the GHL contact
  // too, so the Calendly webhook's server Schedule event can match the person.
  const client = requestClient(req);
  const meta = {
    eventId: metaStr(body.meta?.eventId, 80),
    timezone: metaStr(body.meta?.timezone, 80),
    pageUrl: metaStr(body.meta?.pageUrl),
    fbp: metaStr(body.meta?.fbp, 200),
    fbc: metaStr(body.meta?.fbc, 300),
  };

  // GHL: tags start "Advisor 1 | Applied, not booked". Fields first, then tags.
  const city = typeof body.city === "string" ? body.city.trim().slice(0, 120) : "";
  const ghlPush = email
    ? syncAdvisorContact({
        email,
        firstName: str("first_name"),
        lastName: str("last_name"),
        phone: str("phone"),
        companyName: str("firm"),
        website: str("website"),
        timezone: meta.timezone || undefined,
        fields: {
          meta_fbp: meta.fbp || undefined,
          meta_fbc: meta.fbc || undefined,
          meta_user_agent: client.userAgent.slice(0, 500) || undefined,
          meta_client_ip: client.ip || undefined,
          meta_page_url: meta.pageUrl || undefined,
          firm_name: str("firm"),
          firm_website: str("website"),
          office_city: city,
          application_route: route,
          new_client_source: answerText(answers, "source"),
          can_invest: answerText(answers, "invest"),
          role_at_firm: answerText(answers, "role"),
          firm_setup: answerText(answers, "setup"),
          firm_aum: answerText(answers, "aum"),
          firm_revenue: answerText(answers, "revenue"),
          client_minimum: answerText(answers, "minimum"),
          new_clients_goal_12_months: answerText(answers, "goal"),
          can_host_filming: answerText(answers, "filming"),
          ad_name: ad.utm_content ?? "",
          ad_set_name: ad.utm_term ?? "",
          campaign_name: ad.utm_campaign ?? "",
          ad_image_url: adPicture(ad.utm_content),
          ...applicationFields({
            source: answerText(answers, "source"),
            minimum: answerText(answers, "minimum"),
            goal: answerText(answers, "goal"),
            filming: answerText(answers, "filming"),
          }),
        },
        // "out" (too expensive) never books, so it skips the follow-up workflow.
        addTags: route === "out" ? ["advisor-out"] : ["advisor-applied", `advisor-${route}`],
      })
    : Promise.resolve(false);
  // Conversions API: fit only, like the pixel. Same event IDs as the browser.
  const capiPush =
    route === "fit" && email && meta.eventId
      ? (() => {
          const ids = applicationEventIds(meta.eventId);
          const user = {
            email,
            phone: str("phone"),
            firstName: str("first_name"),
            lastName: str("last_name"),
            city,
            ip: client.ip,
            userAgent: client.userAgent,
            fbp: meta.fbp,
            fbc: meta.fbc,
          };
          return sendMetaEvents([
            { name: "SubmitApplication", eventId: ids.submit, sourceUrl: meta.pageUrl, user },
            { name: "QualifiedApplication", eventId: ids.qualified, sourceUrl: meta.pageUrl, user },
          ]);
        })()
      : Promise.resolve(false);
  const pushes = Promise.all([hubPush, ghlPush, capiPush]);

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    await pushes;
    console.error("[advisor-application] RESEND_API_KEY not set. Submission:", JSON.stringify(body));
    return Response.json({ ok: true, emailed: false });
  }

  const subject = `${tag} Advisor application: ${firm} (${name})`;
  const text = visible.map(([k, v]) => `${k.toUpperCase()}\n${v}`).join("\n\n");
  const html = `<!doctype html><html><body style="margin:0;background:#f2f5f6;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif">
  <div style="max-width:620px;margin:0 auto;padding:28px 20px">
    <div style="background:#0074ff;color:#fff;border-radius:12px;padding:22px 26px">
      <div style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;opacity:0.8">Advisor application</div>
      <div style="font-size:22px;font-weight:600;margin-top:6px">${esc(firm)}</div>
      <div style="font-size:14px;margin-top:4px;opacity:0.9">${esc(name)} &middot; ${esc(tag)}</div>
    </div>
    <div style="background:#fff;border-radius:12px;padding:8px 26px 24px;margin-top:12px">
      ${visible
        .map(
          ([k, v]) => `<div style="margin-top:18px">
        <div style="font-size:11px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#6b6b6b">${esc(k)}</div>
        <div style="margin-top:5px;font-size:14px;line-height:1.55;color:#000">${esc(v)}</div>
      </div>`
        )
        .join("")}
    </div>
  </div></body></html>`;

  try {
    const { error } = await new Resend(key).emails.send({
      from: precallFrom(),
      to: precallRecipients(),
      subject,
      html,
      text,
      ...(email ? { replyTo: email } : {}),
    });
    if (error) console.error("[advisor-application] resend error:", error, JSON.stringify(body));
  } catch (err) {
    console.error("[advisor-application] send failed:", err, JSON.stringify(body));
  }

  await pushes;
  return Response.json({ ok: true });
}
