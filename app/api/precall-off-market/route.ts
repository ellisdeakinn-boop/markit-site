// Receives the off-market real estate pre-call submission and emails it to the
// Markit team. Self-contained: it renders against its own bespoke question
// schema so the two-sided (seller + investor) fields all show up, and it does
// NOT touch the shared hub intake flow. Same Resend pattern as the main
// pre-call route.
//
// Required env:
//   RESEND_API_KEY          - from resend.com (reuse the existing key)
// Optional env:
//   PRE_CALL_NOTIFY_EMAIL   - recipient(s), comma-separated. Default below.
//   PRE_CALL_NOTIFY_FROM    - sender. Default onboarding@resend.dev (no DNS needed).

import { Resend } from "resend";
import { ALL_FIELDS, SECTIONS, type Field } from "../../precall/off-market/questions";
import { precallRecipients, precallFrom } from "../../lib/notify";

export const runtime = "nodejs";

type Payload = Record<string, string | string[] | undefined>;

function asText(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value.filter(Boolean).join(", ");
  return (value ?? "").toString().trim();
}

export async function POST(req: Request) {
  let body: Payload;
  try {
    body = (await req.json()) as Payload;
  } catch {
    return Response.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const missing = ALL_FIELDS.filter((f) => f.required && !asText(body[f.key])).map(
    (f) => f.label
  );
  if (missing.length > 0) {
    return Response.json(
      { ok: false, error: `Missing required answers: ${missing.length}` },
      { status: 422 }
    );
  }

  const businessName = asText(body.business_name) || "a prospect";
  const contactName = asText(body.contact_name) || "Someone";
  const contactEmail = asText(body.contact_email);

  const to = precallRecipients();
  const from = precallFrom();

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error(
      "[precall-off-market] RESEND_API_KEY not set. Submission body:",
      JSON.stringify(body)
    );
    return Response.json(
      { ok: false, error: "Email is not configured yet." },
      { status: 500 }
    );
  }

  const resend = new Resend(key);
  const subject = `Off-market pre-call — ${businessName} (${contactName})`;

  try {
    const { error } = await resend.emails.send({
      from,
      to,
      subject,
      html: renderHtml(body),
      text: renderText(body),
      ...(contactEmail ? { replyTo: contactEmail } : {}),
    });
    if (error) {
      console.error("[precall-off-market] resend error:", error);
      return Response.json({ ok: false, error: "Could not send." }, { status: 502 });
    }
  } catch (err) {
    console.error("[precall-off-market] send failed:", err);
    return Response.json({ ok: false, error: "Could not send." }, { status: 502 });
  }

  return Response.json({ ok: true });
}

function visibleFields(body: Payload): Array<{ field: Field; value: string }> {
  return ALL_FIELDS.map((field) => ({ field, value: asText(body[field.key]) })).filter(
    (row) => row.value
  );
}

function renderText(body: Payload): string {
  return visibleFields(body)
    .map(({ field, value }) => `${field.label.toUpperCase()}\n${value}`)
    .join("\n\n");
}

function renderHtml(body: Payload): string {
  const sectionOf = new Map<string, string>();
  for (const s of SECTIONS) for (const f of s.fields) sectionOf.set(f.key, s.title);

  const block = ({ field, value }: { field: Field; value: string }) => `
    <div style="margin-top:18px">
      <div style="font-size:11px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#6b6b6b">${escapeHtml(field.label)}</div>
      <div style="margin-top:5px;font-size:14px;line-height:1.55;color:#000;white-space:pre-wrap">${escapeHtml(value)}</div>
    </div>`;

  // Group the answers under their section headings so the two sides read cleanly.
  const rows = visibleFields(body);
  const grouped: string[] = [];
  let current = "";
  for (const row of rows) {
    const title = sectionOf.get(row.field.key) ?? "";
    if (title !== current) {
      current = title;
      grouped.push(
        `<div style="font-size:11px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;color:#0074ff;margin-top:26px">${escapeHtml(title)}</div>`
      );
    }
    grouped.push(block(row));
  }

  const business = escapeHtml(asText(body.business_name) || "a prospect");
  const contact = escapeHtml(asText(body.contact_name) || "Someone");

  return `<!doctype html>
<html><body style="margin:0;background:#e5e8ea;font-family:Helvetica Neue,Helvetica,Arial,sans-serif;color:#000">
  <div style="max-width:600px;margin:32px auto;background:#fff;border:1px solid #e5e8ea;border-radius:12px;padding:32px">
    <div style="font-size:11px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#0074ff">Markit / Off-Market Pre-Call</div>
    <h1 style="margin:6px 0 0;font-size:22px;font-weight:700">${business}</h1>
    <div style="margin-top:2px;font-size:13px;color:#6b6b6b">Submitted by ${contact}</div>
    ${grouped.join("")}
    <div style="margin-top:28px;height:3px;background:linear-gradient(120deg,#6eff3e,#40bbff,#0074ff);border-radius:2px"></div>
  </div>
</body></html>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
