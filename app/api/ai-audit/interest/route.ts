// "Yes, I want help with this" after the free AI audit. Tags the contact in
// GHL (ai-audit-wants-help) and emails Ellis. Answers ok when at least one of
// the two got the lead, so the page only thanks them when someone has it.

import { Resend } from "resend";
import { syncAdvisorContact } from "../../../lib/ghl";
import { precallRecipients, precallFrom } from "../../../lib/notify";

export const runtime = "nodejs";

const s = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Light abuse guard: 5 clicks per IP per hour, per server instance.
const hits = new Map<string, number[]>();
function allowed(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (list.length >= 5) return false;
  list.push(now);
  hits.set(ip, list);
  return true;
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (!allowed(ip)) return Response.json({ ok: false }, { status: 429 });
  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const email = s(body.email).toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return Response.json({ ok: false }, { status: 400 });
  const business = s(body.business, 120);
  const ghl = syncAdvisorContact({
    email,
    companyName: business || undefined,
    firstName: s(body.firstName, 60) || undefined,
    phone: s(body.phone, 40) || undefined,
    source: "markiting.agency/ai-audit",
    fields: {},
    addTags: ["ai-audit-wants-help"],
  });
  const key = process.env.RESEND_API_KEY;
  const mail = key
    ? new Resend(key).emails
        .send({
          from: precallFrom(),
          to: precallRecipients(),
          replyTo: email,
          subject: `[AI audit] WANTS HELP: ${business || email}`,
          text: [
            `${s(body.firstName, 60) || "Someone"} at ${business || "a business"} ran the free AI audit and clicked "Yes, I want help with this".`,
            `Service: ${s(body.service, 80) || "-"} in ${[s(body.city, 80), s(body.state, 40)].filter(Boolean).join(", ") || "-"}`,
            `Email: ${email}`,
            `Mobile: ${s(body.phone, 40) || "not given (email only)"}`,
          ].join("\n"),
        })
        .then((r) => !r.error)
        .catch((err) => {
          console.error("[ai-audit/interest] email failed:", err);
          return false;
        })
    : Promise.resolve(false).finally(() => console.error("[ai-audit/interest] RESEND_API_KEY not set:", email, business));
  const [g, m] = await Promise.all([ghl.catch(() => false), mail]);
  // Only tell the visitor it worked if someone actually has the lead.
  if (!g && !m) return Response.json({ ok: false }, { status: 502 });
  return Response.json({ ok: true });
}
