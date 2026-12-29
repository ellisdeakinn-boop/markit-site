// Which ad someone came from. Our Meta ads carry utm_* tags in their link; we
// save them when the page loads and send them with the application, so Ellis can
// see the ad behind every lead. Kept for 30 days on this device, so a visitor
// who watches the video and comes back later to apply still counts. A new
// tagged visit replaces the old one.

export const AD_FIELDS = [
  ["utm_content", "Ad"],
  ["utm_term", "Ad set"],
  ["utm_campaign", "Campaign"],
  ["utm_source", "Came from"],
  ["utm_medium", "Traffic type"],
] as const;

export type Attribution = Partial<Record<(typeof AD_FIELDS)[number][0], string>>;

const KEY = "mk_adv_attribution";
const MAX_AGE = 30 * 24 * 60 * 60 * 1000;

/** Keep only known tags, as short strings. Used on both sides of the request. */
export function cleanAttribution(raw: unknown): Attribution {
  const out: Attribution = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [key] of AD_FIELDS) {
    const v = (raw as Record<string, unknown>)[key];
    if (typeof v === "string" && v.trim()) out[key] = v.trim().slice(0, 200);
  }
  return out;
}

export function captureAttribution(): void {
  const tags = cleanAttribution(Object.fromEntries(new URLSearchParams(window.location.search)));
  if (!Object.keys(tags).length) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), tags }));
  } catch {
    // Storage blocked: readAttribution falls back to the address bar.
  }
}

export function readAttribution(): Attribution {
  const now = cleanAttribution(Object.fromEntries(new URLSearchParams(window.location.search)));
  if (Object.keys(now).length) return now;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as { at?: number; tags?: unknown } | null;
    if (saved?.at && Date.now() - saved.at < MAX_AGE) return cleanAttribution(saved.tags);
  } catch {
    // Nothing saved, or storage blocked.
  }
  return {};
}
