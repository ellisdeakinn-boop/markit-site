// Shared question schema for the pre-call discovery form. Used by the client
// form (rendering inputs) and the API route (rendering the email), so labels
// and ordering can never drift between the two.
//
// The form is personalized per prospect: buildSections() takes what we already
// know from their Calendly booking (niche, services they want, their own words
// for the bottleneck) and returns a tailored question set. Field KEYS are
// identical across every variant; only labels, inclusion, and emphasis change.
// ALL_FIELDS is the master superset the API validates and emails against.

export type FieldType = "short" | "long" | "checkbox";

export interface Field {
  /** Stable key used in the POST body and email. */
  key: string;
  /** Question shown to the prospect and used as the email label. */
  label: string;
  type: FieldType;
  required?: boolean;
  /** Only for type "checkbox". */
  options?: string[];
  /** Lets a checkbox group accept a free-text "other" value. */
  allowOther?: boolean;
  placeholder?: string;
}

export interface Section {
  /** Eyebrow number shown beside the title, e.g. "01". */
  no: string;
  title: string;
  fields: Field[];
}

// Niches the Calendly webhook classifies a prospect into. "other" and unknown
// fall back to the generic wording.
export type Niche =
  | "dtc_ecom"
  | "restaurant_hospitality"
  | "local_service"
  | "coach_consultant"
  | "b2b_services"
  | "other";

// What we already know about a prospect when rendering their personal page.
export interface PrecallContext {
  niche?: string | null;
  /** Service labels ticked on the Calendly form. */
  services?: string[];
  /** Their own words from booking, played back instead of re-asked. */
  bottleneck?: string | null;
  revenueBand?: string | null;
}

// --- Base question set (business-neutral wording) ---

const BASE_SECTIONS: Section[] = [
  {
    no: "00",
    title: "Who you are",
    fields: [
      { key: "contact_name", label: "Your name", type: "short", required: true },
      { key: "business_name", label: "Business name", type: "short", required: true },
      {
        key: "contact_email",
        label: "Best email to reach you",
        type: "short",
        required: true,
        placeholder: "you@business.com",
      },
    ],
  },
  {
    no: "01",
    title: "The offer",
    fields: [
      {
        key: "offer_what",
        label: "What do you sell, and who is it for? One sentence is fine.",
        type: "long",
        required: true,
      },
      {
        key: "offer_price",
        label: "What does it cost, and is that one-time, payment plan, or recurring?",
        type: "short",
        required: true,
      },
      {
        key: "offer_transformation",
        label: "What changes for the customer after they buy? Where do they start, where do they end up?",
        type: "long",
        required: true,
      },
      {
        key: "offer_proof",
        label: "What proof do you have that it works? Results, reviews, case studies, or your own track record.",
        type: "long",
      },
      {
        key: "offer_differentiator",
        label: "What makes you different from the competitors your buyer could pick instead?",
        type: "long",
      },
    ],
  },
  {
    no: "02",
    title: "The numbers",
    fields: [
      { key: "num_revenue", label: "What is your current monthly revenue, roughly?", type: "short", required: true },
      { key: "num_new_clients", label: "How many new customers do you take on in a typical month?", type: "short", required: true },
      { key: "num_avg_sale", label: "What is your average sale value once someone buys?", type: "short", required: true },
      { key: "num_cpl", label: "What does it cost you to get a lead right now, if you know?", type: "short" },
      { key: "num_leads", label: "How many leads or enquiries do you get in a month, and where do they come from?", type: "long" },
    ],
  },
  {
    no: "03",
    title: "The funnel",
    fields: [
      {
        key: "funnel_journey",
        label: "Walk me through how a stranger becomes a paying customer today, step by step.",
        type: "long",
        required: true,
      },
      { key: "funnel_dropoff", label: "Where in that journey do people drop off or go cold?", type: "long" },
      {
        key: "funnel_sell_method",
        label: "How do you sell? Pick all that apply.",
        type: "checkbox",
        required: true,
        options: ["Sales calls", "DMs", "Webinar", "Straight from content", "They just buy online"],
        allowOther: true,
      },
      {
        key: "funnel_show_close",
        label: "If you run sales calls: what percentage show up, and what percentage close?",
        type: "short",
      },
      { key: "funnel_stack", label: "What tools are you using to run all this? CRM, booking, email, payment, etc.", type: "long" },
      { key: "leads_handling", label: "When a new lead comes in, what happens in the first hour?", type: "long" },
    ],
  },
  {
    no: "04",
    title: "Traffic and audience",
    fields: [
      {
        key: "traffic_source",
        label: "How are people finding you right now?",
        type: "checkbox",
        required: true,
        options: ["Organic content", "Paid ads", "Referrals", "Affiliates", "Walk-ins / local"],
        allowOther: true,
      },
      { key: "traffic_audience", label: "What is your audience size and on which platforms?", type: "long" },
      { key: "traffic_ads", label: "Are you running paid ads? If so, what is the monthly budget and the rough return?", type: "long" },
      { key: "content_current", label: "What content are you putting out now, and who makes it?", type: "long" },
    ],
  },
  {
    no: "05",
    title: "The bottleneck",
    fields: [
      { key: "bottleneck_main", label: "Single biggest thing holding your revenue back right now?", type: "long", required: true },
      { key: "bottleneck_tried", label: "What have you already tried to fix it, and what happened?", type: "long" },
      { key: "bottleneck_goal", label: "What does this worked look like 90 days from now? Give me a number.", type: "long", required: true },
    ],
  },
  {
    no: "06",
    title: "Fit and logistics",
    fields: [
      { key: "fit_why_now", label: "Why now? What made you book this call this week specifically?", type: "long", required: true },
      { key: "fit_decision", label: "Who else is involved in the decision, or is it just you?", type: "short" },
      { key: "fit_budget", label: "What is your rough budget or appetite for investing in growth right now?", type: "short" },
      { key: "fit_anything_else", label: "Anything I have not asked that I should know before we talk?", type: "long" },
    ],
  },
];

// --- Niche wording overrides (labels only; keys and structure never change) ---

const NICHE_OVERRIDES: Record<string, Record<string, Partial<Field>>> = {
  dtc_ecom: {
    offer_what: { label: "What are your hero products, and who buys them? One sentence is fine." },
    offer_price: { label: "What is your average order value, and do you run subscriptions or bundles?" },
    offer_transformation: { label: "Why do customers buy it? What is the job the product does for them?" },
    offer_proof: { label: "What proof do you have? Review count, rating, repeat rate, or standout customer results." },
    num_new_clients: { label: "How many orders do you do in a typical month?" },
    num_avg_sale: { label: "What is your average order value?" },
    funnel_journey: { label: "Walk me through how a stranger becomes a customer today. Ad, page, checkout, whatever the real path is." },
  },
  restaurant_hospitality: {
    offer_what: { label: "Describe the venue and who a typical night's guests are. One sentence is fine." },
    offer_price: { label: "What is the average spend per guest?" },
    offer_transformation: { label: "What occasion brings people in, and what makes the night worth talking about after?" },
    offer_proof: { label: "What proof do you have? Ratings, review count, awards, press, packed nights." },
    num_new_clients: { label: "Roughly how many covers do you do in a typical week?" },
    num_avg_sale: { label: "Average spend per head?" },
    funnel_journey: { label: "How does someone go from hearing about you to sitting at a table? Walk me through it." },
  },
  local_service: {
    offer_what: { label: "What services do you offer, and who calls you? One sentence is fine." },
    offer_price: { label: "What is your average job or ticket value?" },
    offer_transformation: { label: "What does a customer get out of hiring you over doing nothing or going cheap?" },
    num_new_clients: { label: "How many new jobs do you book in a typical month?" },
    num_avg_sale: { label: "Average job value once someone books?" },
    funnel_journey: { label: "Walk me through how someone goes from needing the service to booking you, step by step." },
  },
  coach_consultant: {
    offer_what: { label: "What is the program or offer you sell, and who is it for? One sentence is fine." },
    offer_price: { label: "What is the price, and is it one-time, payment plan, or recurring?" },
    offer_transformation: { label: "What is the core transformation a client gets? Where do they start, where do they end up?" },
    offer_differentiator: { label: "What makes you different from the other coaches or mentors your buyer could pick instead?" },
    num_new_clients: { label: "How many new clients do you sign in a typical month?" },
  },
  b2b_services: {
    offer_what: { label: "What service do you sell, and which businesses buy it? One sentence is fine." },
    offer_price: { label: "What is a typical contract worth, and is it project-based or retained?" },
    offer_transformation: { label: "What result does a client get, and how do they measure it?" },
    num_new_clients: { label: "How many new accounts do you close in a typical quarter?" },
    num_avg_sale: { label: "Average contract value once someone signs?" },
  },
};

// --- Service-aware inclusion and emphasis ---
// Keys that only render when the prospect ticked a matching service at booking
// (or on the generic form, never; the generic form stays short).
const SERVICE_CONDITIONAL: Record<string, (services: string[]) => boolean> = {
  leads_handling: (s) => s.some((x) => /lead generation/i.test(x)),
  content_current: (s) => s.some((x) => /video|content|social/i.test(x)),
};

// Label sharpening when a service was explicitly requested.
function serviceOverrides(services: string[]): Record<string, Partial<Field>> {
  const out: Record<string, Partial<Field>> = {};
  if (services.some((s) => /paid advertising/i.test(s))) {
    out.traffic_ads = {
      label:
        "You said you want paid ads. What have you run before, at what budget, and what happened?",
    };
  }
  if (services.some((s) => /website|funnel/i.test(s))) {
    out.funnel_stack = {
      label:
        "You said you want a website or funnel build. What exists today, and what tools run it? CRM, booking, email, payment.",
    };
  }
  return out;
}

// --- Builder ---

export function buildSections(ctx: PrecallContext = {}): Section[] {
  const services = ctx.services ?? [];
  const overrides: Record<string, Partial<Field>> = {
    ...(NICHE_OVERRIDES[ctx.niche ?? ""] ?? {}),
    ...serviceOverrides(services),
  };

  // Play back their own booking answers instead of re-asking cold.
  const bottleneck = (ctx.bottleneck ?? "").trim();
  if (bottleneck) {
    overrides.bottleneck_main = {
      label: `At booking you said your biggest bottleneck is: "${bottleneck}". Walk me through what that looks like week to week.`,
    };
  }
  const revenueBand = (ctx.revenueBand ?? "").trim();
  if (revenueBand) {
    overrides.num_revenue = {
      label: `You said ${revenueBand} annual revenue at booking. What is the monthly number, roughly?`,
    };
  }

  return BASE_SECTIONS.map((section) => ({
    ...section,
    fields: section.fields
      .filter((f) => {
        const cond = SERVICE_CONDITIONAL[f.key];
        return cond ? cond(services) : true;
      })
      .map((f) => (overrides[f.key] ? { ...f, ...overrides[f.key] } : f)),
  }));
}

// Generic form (public /pre-call-form, no booking context).
export const SECTIONS: Section[] = buildSections();

// Master superset for API validation and the email render. Includes the
// service-conditional fields so a personalized submission always has a label.
export const ALL_FIELDS: Field[] = BASE_SECTIONS.flatMap((s) => s.fields);
