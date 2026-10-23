// Sends an internal notification email on behalf of markit-hub. The hub can't
// hold the Resend key (sensitive Vercel env vars can't be read back out), so it
// relays server-to-server through this endpoint, authenticated with the same
// shared INTAKE_SECRET the site uses when it forwards intake to the hub.
//
// Recipient is fixed server-side (never taken from the payload) so a leaked
// secret can't turn this into an open mailer.
//
// Required env:
//   RESEND_API_KEY       - from resend.com (same key as the pre-call notify)
//   INTAKE_SECRET        - shared secret with markit-hub
// Optional env:
//   HUB_NOTIFY_EMAIL     - recipient(s), comma-separated. Default below.
//   HUB_NOTIFY_FROM      - sender. Default onboarding@resend.dev (no DNS needed).

import { Resend } from "resend";

export const runtime = "nodejs";

const DEFAULT_TO = "ellisdeakinn@gmail.com";
const DEFAULT_FROM = "Markit Hub <onboarding@resend.dev>";

type Payload = { subject?: string; text?: string };

export async function POST(req: Request) {
  const secret = process.env.INTAKE_SECRET;
  if (!secret || req.headers.get("x-intake-secret") !== secret) {
    return Response.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  }

  let body: Payload;
  try {
    body = (await req.json()) as Payload;
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const subject = (body.subject ?? "").toString().trim();
  const text = (body.text ?? "").toString().trim();
  if (!subject || !text) {
    return Response.json(
      { ok: false, error: "subject and text are required." },
      { status: 422 },
    );
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("[notify-email] RESEND_API_KEY not set. Would send:", subject);
    return Response.json({ ok: false, error: "Email not configured." }, { status: 503 });
  }

  const to = (process.env.HUB_NOTIFY_EMAIL ?? DEFAULT_TO)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const from = process.env.HUB_NOTIFY_FROM ?? DEFAULT_FROM;

  const resend = new Resend(key);
  try {
    const { error } = await resend.emails.send({ from, to, subject, text });
    if (error) {
      console.error("[notify-email] resend error:", error);
      return Response.json({ ok: false, error: "Send failed." }, { status: 502 });
    }
  } catch (err) {
    console.error("[notify-email] send threw:", err);
    return Response.json({ ok: false, error: "Send failed." }, { status: 502 });
  }

  return Response.json({ ok: true });
}
