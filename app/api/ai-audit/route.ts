// Runs the free AI audit for /ai-audit and captures the lead.
// The audit answer never waits on lead capture failing: GHL and the email to
// Ellis run alongside, and errors are logged, not shown.
//
// Copy spec: AutmnOS clients/markit/drafts/2026-12-29-landing-page-ai-audit.md

import { Resend } from "resend";
import { runAudit, liveEngines, ENGINE_LABEL, type AuditInput, type AuditResult } from "../../lib/ai-audit";
import { syncAdvisorContact } from "../../lib/ghl";
import { bookingLink } from "../../ai-audit/booking";
import { precallRecipients, precallFrom } from "../../lib/notify";

export const runtime = "nodejs";
export const maxDuration = 90;

// Light abuse guard: 3 audits per IP per hour, per server instance.
const hits = new Map<string, number[]>();
function allowed(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (list.length >= 3) return false;
  list.push(now);
  hits.set(ip, list);
  return true;
}

const s = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const esc = (x: string) => x.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const input: AuditInput = {
    business: s(body.business, 120),
    website: s(body.website, 200),
    service: s(body.service, 80),
    city: s(body.city, 80),
    state: s(body.state, 40),
  };
  const firstName = s(body.firstName, 80);
  const email = s(body.email, 200).toLowerCase();
  const phone = s(body.phone, 40);
  if (!input.business || !input.service || !input.city || !input.state || !/^\S+@\S+\.\S+$/.test(email)) {
    return Response.json({ ok: false, error: "Please fill in every field." }, { status: 400 });
  }
  // Capture the lead first, so a limit, a missing key or a failed audit never loses the contact.
  const contact = {
    email,
    firstName,
    phone,
    companyName: input.business,
    website: input.website,
    source: "markiting.agency/ai-audit",
    fields: {},
  };
  // Text consent record: the tag names the consent wording version shown under the mobile field
  // (AuditApp.tsx, id="sms-consent"); GHL keeps when the tag was added. Bump the version if that text changes.
  const consentTags = phone ? ["sms-consent-ai-audit-v1"] : [];
  const early = syncAdvisorContact({ ...contact, addTags: ["ai-audit", ...consentTags] }).catch((err) =>
    console.error("[ai-audit] early GHL sync failed:", err),
  );

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (!allowed(ip)) {
    await early;
    return Response.json({ ok: false, error: "You've run a few audits already. Try again in an hour." }, { status: 429 });
  }
  if (!liveEngines().length) {
    console.error("[ai-audit] no engine keys set");
    await early;
    return Response.json({ ok: false, error: "The audit is down for a moment. Please try again soon." }, { status: 503 });
  }

  let result: AuditResult;
  try {
    result = await runAudit(input);
  } catch (err) {
    console.error("[ai-audit] run failed:", err);
    await early;
    const key = process.env.RESEND_API_KEY;
    if (key) {
      await new Resend(key).emails
        .send({
          from: precallFrom(),
          to: precallRecipients(),
          replyTo: email,
          subject: `[AI audit] FAILED RUN: ${input.business}, ${input.city} ${input.state}`,
          text: `The audit failed for this lead, so they saw an error.\nBusiness: ${input.business}\nWebsite: ${input.website}\nWhat they do: ${input.service}\nWhere: ${input.city}, ${input.state}\nName: ${firstName}\nEmail: ${email}\nMobile: ${phone}`,
        })
        .catch((e) => console.error("[ai-audit] failed-run email failed:", e));
    }
    return Response.json({ ok: false, error: "Something went wrong running the audit. Please try again." }, { status: 500 });
  }
  await early;

  const summary = `AI named them in ${result.hits} of ${result.total} answers (${result.engines.map((e) => ENGINE_LABEL[e]).join(", ")}). Site ${result.siteScore ?? "-"}/100.`;
  // The follow-up emails in GHL merge these fields, so every line they show is worked out here.
  const firstFail = result.site.find((c) => !c.ok);
  const fixLine = firstFail
    ? `${firstFail.label}: ${firstFail.fix}`
    : result.site.length === 0
      ? "Add your website and run it again to see what to fix first on your site."
      : "Your site passed every check we ran, so the next place to look is your Google profile and listings.";
  const ghl = syncAdvisorContact({
    ...contact,
    fields: {
      ai_audit_service: input.service,
      ai_audit_city: input.city,
      ai_audit_state: input.state,
      ai_audit_engine: result.engines.length === 1 ? ENGINE_LABEL[result.engines[0]] : "AI",
      ai_audit_hits: String(result.hits),
      ai_audit_total: String(result.total),
      ai_audit_top_competitor: result.instead[0]?.name ?? "another business",
      ai_audit_competitors: result.instead.map((x) => x.name).join(", "),
      ai_audit_fix_line: fixLine,
      ai_audit_site_score: result.siteScore === null ? "" : String(result.siteScore),
      ai_audit_booking_link: bookingLink({ firstName, email, phone }),
    },
    addTags: ["ai-audit", ...consentTags, result.hits === 0 ? "ai-audit-not-named" : "ai-audit-named"],
  });
  const mail = (async () => {
    const key = process.env.RESEND_API_KEY;
    if (!key) {
      console.error("[ai-audit] RESEND_API_KEY not set. Lead:", JSON.stringify({ input, firstName, email, phone, summary }));
      return;
    }
    const rows: Array<[string, string]> = [
      ["Business", input.business],
      ["Website", input.website],
      ["What they do", input.service],
      ["Where", `${input.city}, ${input.state}`],
      ["Name", firstName],
      ["Email", email],
      ["Mobile", phone],
      ["Audit", summary],
      ["AI recommended instead", result.instead.map((x) => `${x.name} (${x.count})`).join(", ")],
      ["Failing site checks", result.site.filter((c) => !c.ok).map((c) => c.label).join("; ")],
    ];
    try {
      await new Resend(key).emails.send({
        from: precallFrom(),
        to: precallRecipients(),
        replyTo: email,
        subject: `[AI audit] ${input.business}, ${input.city} ${input.state}: named ${result.hits}/${result.total}`,
        text: rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n"),
        html: `<div style="font-family:-apple-system,Helvetica,Arial,sans-serif;font-size:14px;line-height:1.6">${rows
          .filter(([, v]) => v)
          .map(([k, v]) => `<p><b>${esc(k)}</b><br>${esc(v)}</p>`)
          .join("")}</div>`,
      });
    } catch (err) {
      console.error("[ai-audit] email failed:", err);
    }
  })();
  await Promise.allSettled([ghl, mail]);

  return Response.json({ ok: true, result, engineLabels: result.engines.map((e) => ENGINE_LABEL[e]) });
}
