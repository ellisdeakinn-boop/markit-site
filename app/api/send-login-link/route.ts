// Emails a one-time Markit Hub sign-in link on behalf of markit-hub. Same
// arrangement as /api/notify-email: the hub can't hold the Resend key, so it
// relays through here with the shared INTAKE_SECRET.
//
// Unlike notify-email the recipient comes from the payload (the link has to
// reach the person signing in), so it is locked to team addresses: only
// @markiting.agency inboxes, overridable via LOGIN_LINK_DOMAINS (comma
// separated). A leaked secret still can't turn this into an open mailer.
//
// The Resend account has no verified domain (testing mode only delivers to the
// account owner), so when Gmail OAuth env vars are present this sends through
// the Gmail API as ellisdeakinn@gmail.com instead. The token is scoped to
// gmail.send only: it can send mail, it can't read anything. Once
// markiting.agency is verified at resend.com/domains, drop the GMAIL_* env
// vars and this falls back to Resend automatically.
//
// Required env:
//   INTAKE_SECRET    - shared secret with markit-hub
//   and either GMAIL_CLIENT_ID + GMAIL_CLIENT_SECRET + GMAIL_REFRESH_TOKEN
//   or RESEND_API_KEY (same key as notify-email)
// Optional env:
//   LOGIN_LINK_DOMAINS - allowed recipient domains. Default markiting.agency.
//   HUB_NOTIFY_FROM    - Resend sender. Default onboarding@resend.dev.

import { Resend } from "resend";

export const runtime = "nodejs";

const DEFAULT_FROM = "Markit Hub <onboarding@resend.dev>";

type Payload = { to?: string; link?: string };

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

  const to = (body.to ?? "").toString().trim().toLowerCase();
  const link = (body.link ?? "").toString().trim();
  if (!to || !link) {
    return Response.json({ ok: false, error: "to and link are required." }, { status: 422 });
  }
  if (!link.startsWith("https://hub.markiting.agency/")) {
    return Response.json({ ok: false, error: "link must point at the hub." }, { status: 422 });
  }

  const domains = (process.env.LOGIN_LINK_DOMAINS ?? "markiting.agency")
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);
  const domain = to.split("@")[1] ?? "";
  if (!domain || !domains.includes(domain)) {
    return Response.json({ ok: false, error: "Recipient not allowed." }, { status: 422 });
  }

  const subject = "Your Markit Hub sign-in link";
  const text = [
    "Here's your sign-in link for the Markit Hub:",
    "",
    link,
    "",
    "It works for 15 minutes and signs you in once. If you didn't request it, ignore this email.",
  ].join("\n");

  const gmailReady =
    process.env.GMAIL_CLIENT_ID &&
    process.env.GMAIL_CLIENT_SECRET &&
    process.env.GMAIL_REFRESH_TOKEN;

  if (gmailReady) {
    try {
      await sendViaGmail(to, subject, text);
      return Response.json({ ok: true });
    } catch (err) {
      console.error("[send-login-link] Gmail send failed:", err);
      return Response.json({ ok: false, error: "Send failed." }, { status: 502 });
    }
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("[send-login-link] no Gmail env and RESEND_API_KEY not set.");
    return Response.json({ ok: false, error: "Email not configured." }, { status: 503 });
  }

  const resend = new Resend(key);
  try {
    const { error } = await resend.emails.send({
      from: process.env.HUB_NOTIFY_FROM ?? DEFAULT_FROM,
      to: [to],
      subject,
      text,
    });
    if (error) {
      console.error("[send-login-link] Resend error:", error);
      return Response.json({ ok: false, error: "Send failed." }, { status: 502 });
    }
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[send-login-link] Send failed:", err);
    return Response.json({ ok: false, error: "Send failed." }, { status: 502 });
  }
}

// Minimal Gmail API send: refresh the access token, then post a raw RFC 822
// message. Gmail rewrites the From header to the authenticated account, so the
// display name is all we control.
async function sendViaGmail(to: string, subject: string, text: string): Promise<void> {
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GMAIL_CLIENT_ID!,
      client_secret: process.env.GMAIL_CLIENT_SECRET!,
      refresh_token: process.env.GMAIL_REFRESH_TOKEN!,
      grant_type: "refresh_token",
    }),
  });
  if (!tokenRes.ok) {
    throw new Error(`token refresh failed: ${tokenRes.status} ${await tokenRes.text()}`);
  }
  const { access_token } = (await tokenRes.json()) as { access_token: string };

  const raw = [
    `From: Markit Hub <ellisdeakinn@gmail.com>`,
    `To: ${to}`,
    `Subject: ${subject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "",
    text,
  ].join("\r\n");
  const encoded = Buffer.from(raw)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const sendRes = await fetch(
    "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw: encoded }),
    },
  );
  if (!sendRes.ok) {
    throw new Error(`gmail send failed: ${sendRes.status} ${await sendRes.text()}`);
  }
}
