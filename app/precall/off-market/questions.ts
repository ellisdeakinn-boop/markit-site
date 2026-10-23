// Bespoke pre-call question set for the off-market real estate prospect. This
// business has two distinct customers — home sellers (sell-side) and
// investors/developers (buy-side) — so the form asks about both audiences
// separately instead of squeezing them into one generic "offer" block.
//
// The shape mirrors the shared pre-call schema (Section -> Field) so the form
// component and the email route can walk the same list and never drift. Keys
// are stable and used verbatim in the POST body and the notification email.

export type FieldType = "short" | "long" | "checkbox";

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
  allowOther?: boolean;
  placeholder?: string;
  help?: string;
}

export interface Section {
  no: string;
  title: string;
  /** Short line under the section title for the two-sided sections. */
  blurb?: string;
  fields: Field[];
}

export const SECTIONS: Section[] = [
  {
    no: "00",
    title: "Who you are",
    fields: [
      { key: "contact_name", label: "Your name", type: "short", required: true },
      {
        key: "business_name",
        label: "Business or brokerage name",
        type: "short",
        required: true,
      },
      {
        key: "contact_email",
        label: "Best email to reach you",
        type: "short",
        required: true,
        placeholder: "you@business.com",
      },
      {
        key: "market_area",
        label: "Which market do you work? City, region, and the areas you focus on.",
        type: "short",
        required: true,
      },
      {
        key: "years_in",
        label: "How long have you been doing the off-market thing specifically?",
        type: "short",
      },
    ],
  },
  {
    no: "01",
    title: "The model",
    fields: [
      {
        key: "model_pitch",
        label:
          "In your own words, how does the off-market model work? Pretend I know nothing about real estate.",
        type: "long",
        required: true,
      },
      {
        key: "model_edge",
        label:
          "How do you actually find properties before they hit the market? What's the source that other agents don't have?",
        type: "long",
        required: true,
        help: "You don't have to give away the secret sauce. Just the shape of it.",
      },
      {
        key: "model_priority",
        label: "Right now, which side needs more attention?",
        type: "checkbox",
        required: true,
        options: [
          "More home sellers (supply)",
          "More investors / developers (demand)",
          "Both equally",
        ],
      },
    ],
  },
  {
    no: "02",
    title: "Home sellers",
    blurb: "The sell-side. People who own a property and might move it quietly.",
    fields: [
      {
        key: "seller_ideal",
        label:
          "Who's your ideal seller? Situation, property type, and rough price band.",
        type: "long",
        required: true,
      },
      {
        key: "seller_hook",
        label:
          "Why would a seller go off-market with you instead of listing on the open market? What's the real reason it wins for them?",
        type: "long",
        required: true,
      },
      {
        key: "seller_source",
        label:
          "How does a seller find you and decide to work with you today? Walk me through it step by step.",
        type: "long",
        required: true,
      },
      {
        key: "seller_volume",
        label:
          "How many sell-side deals have you closed in the last 12 months, and what's your average commission on one?",
        type: "short",
      },
      {
        key: "seller_proof",
        label:
          "Give me one specific off-market sale you're proud of. The property, the situation, and the numbers.",
        type: "long",
        help: "This becomes the proof we build seller-facing content around.",
      },
    ],
  },
  {
    no: "03",
    title: "Investors & developers",
    blurb: "The buy-side. The people you place off-market deals with.",
    fields: [
      {
        key: "buyer_ideal",
        label:
          "Who's your ideal investor or developer? Buy box, deal size, and are they cash or financed?",
        type: "long",
        required: true,
      },
      {
        key: "buyer_value",
        label:
          "What do you give them that they can't get anywhere else? Be specific about the deal flow, exclusivity, or access.",
        type: "long",
        required: true,
      },
      {
        key: "buyer_source",
        label:
          "How does a new investor find you and get on your list today? Walk me through it.",
        type: "long",
        required: true,
      },
      {
        key: "buyer_list",
        label:
          "How many active investor buyers are on your list, and how many deals have you placed with them in the last 12 months?",
        type: "short",
      },
      {
        key: "buyer_proof",
        label:
          "Give me one deal you sourced off-market and placed with an investor. What was it, and what did it do for them?",
        type: "long",
        help: "This becomes the proof we build investor-facing content around.",
      },
    ],
  },
  {
    no: "04",
    title: "Proof and trust",
    fields: [
      {
        key: "proof_track",
        label:
          "What's the hard proof that the off-market thing is real? Total volume, deals sourced, years, anything with a number on it.",
        type: "long",
        required: true,
      },
      {
        key: "proof_assets",
        label:
          "Do you have footage, photos, or permission to show past deals publicly? Testimonials from either side?",
        type: "long",
      },
      {
        key: "proof_trust_gap",
        label:
          "When a new seller or investor is skeptical of you, what's the doubt in their head, and how do you usually kill it?",
        type: "long",
      },
    ],
  },
  {
    no: "05",
    title: "Content and traffic today",
    fields: [
      {
        key: "content_now",
        label:
          "What content are you putting out right now, on which platforms, and who makes it?",
        type: "long",
        required: true,
      },
      {
        key: "content_split",
        label:
          "Of the content you make, how much speaks to sellers vs investors? Or is it all mixed together?",
        type: "long",
      },
      {
        key: "traffic_audience",
        label: "What's your audience size, and on which platforms?",
        type: "long",
      },
      {
        key: "traffic_ads",
        label:
          "Are you running paid ads? If so, what budget, which side are they aimed at, and what's the result?",
        type: "long",
      },
    ],
  },
  {
    no: "06",
    title: "The numbers",
    fields: [
      {
        key: "num_gci",
        label: "Roughly what's your annual GCI right now?",
        type: "short",
        required: true,
      },
      {
        key: "num_deals",
        label: "How many deals do you close in a typical month, across both sides?",
        type: "short",
        required: true,
      },
      {
        key: "num_avg_commission",
        label: "Average commission per deal once one closes?",
        type: "short",
      },
      {
        key: "num_cpl",
        label: "What does it cost you to get a lead right now, if you know?",
        type: "short",
      },
    ],
  },
  {
    no: "07",
    title: "The bottleneck",
    fields: [
      {
        key: "bottleneck_main",
        label: "Single biggest thing holding your growth back right now?",
        type: "long",
        required: true,
      },
      {
        key: "bottleneck_constraint",
        label:
          "Is the constraint more seller supply or investor demand? If you had 10 more of one tomorrow, which moves the needle?",
        type: "long",
        required: true,
      },
      {
        key: "bottleneck_tried",
        label: "What have you already tried to fix it, and what happened?",
        type: "long",
      },
      {
        key: "bottleneck_goal",
        label:
          "What does this working look like 90 days from now? Give me a number, deals or GCI.",
        type: "long",
        required: true,
      },
    ],
  },
  {
    no: "08",
    title: "Fit and logistics",
    fields: [
      {
        key: "fit_why_now",
        label: "Why now? What made you book this call this week specifically?",
        type: "long",
        required: true,
      },
      {
        key: "fit_decision",
        label: "Who else is involved in the decision, or is it just you?",
        type: "short",
      },
      {
        key: "fit_budget",
        label:
          "What's your rough appetite for investing in growth right now?",
        type: "short",
      },
      {
        key: "fit_anything_else",
        label: "Anything I haven't asked that I should know before we talk?",
        type: "long",
      },
    ],
  },
];

// Flat superset for the email route to render labels against.
export const ALL_FIELDS: Field[] = SECTIONS.flatMap((s) => s.fields);
