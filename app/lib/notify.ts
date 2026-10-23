// Shared recipient resolution for every pre-call questionnaire notification.
//
// Ellis must ALWAYS receive the submission email. PRE_CALL_NOTIFY_EMAIL can add
// more recipients (team, second inbox) but can never replace him, so a
// misconfigured env var can't silently cut him off from his own leads. Any new
// pre-call route should send to precallRecipients() so this stays true.

// Hard-wired owner inbox. Every pre-call submission lands here no matter what.
export const OWNER_EMAIL = "ellisdeakinn@gmail.com";

/**
 * Returns the de-duplicated list of recipients for a pre-call notification:
 * the owner inbox, always, plus anything in PRE_CALL_NOTIFY_EMAIL.
 */
export function precallRecipients(): string[] {
  const extra = (process.env.PRE_CALL_NOTIFY_EMAIL ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const all = [OWNER_EMAIL, ...extra];
  // Case-insensitive de-dupe, preserving first-seen order.
  const seen = new Set<string>();
  return all.filter((e) => {
    const k = e.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** Sender for pre-call notifications. Default needs no DNS. */
export function precallFrom(): string {
  return process.env.PRE_CALL_NOTIFY_FROM ?? "Markit Pre-Call <onboarding@resend.dev>";
}
