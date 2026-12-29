// Copy for the financial advisor VSL page at /advisors.
//
// Source of truth: Clients/markit/funnels/financial-advisors/01-vsl-page-copy.md
// and 02-application-booking-confirmation.md in the vault. Every claim here is
// already in the VSL and the ads. Meta reviews this page as part of the ad, so
// add nothing new without checking it against those files first.

// Copy for the "detail" section on /advisors/booked (moved off /advisors on
// 2026-12-28). Approved spec: AutmnOS
// clients/markit/drafts/2026-12-28-landing-page-advisors-booked.md
export const INCLUDED = [
  "Ad scripts written for your firm, about what your clients worry about",
  "Filming at your office, where you just read the scripts",
  "Editing, captions and the sizes Facebook and Instagram need",
  "Your ads run by us, with fresh ones going in when the old ones get tired",
  "A booking page that asks how much people have to invest, so only people at your minimum can book",
  "Meetings that go straight onto your calendar",
  "A text to everyone who books, plus short videos and emails from you before the meeting",
  "A review pack for your compliance officer before anything goes live",
  "A weekly report on what you spent, who booked and who showed up",
];

export const STEPS = [
  {
    k: "01",
    t: "The ad does the targeting",
    d: "We write your ads about what your clients worry about, like when to take Social Security and making their savings last, and it's you on camera.",
  },
  {
    k: "02",
    t: "The form does the screening",
    d: "Before anyone can book, they tell us how much they have to invest, and if it's under your minimum, they can't book.",
  },
  {
    k: "03",
    t: "The calendar does the booking",
    d: "The right people pick a time and it goes straight onto your calendar, then they get a text, plus short videos and emails from you, so they show up already knowing you.",
  },
];

export const FAQ = [
  {
    q: "What does it cost?",
    a: "A monthly fee, plus your ad spend, which goes straight to Facebook from your own account, not to us. We go through the exact numbers on the call, along with the budget we'd start you on.",
  },
  {
    q: "How much of my time does it take?",
    a: "About four hours a month on camera at your office. We write the scripts, so you just read them. You don't post anything yourself, and you don't chase anyone.",
  },
  {
    q: "Who is this for?",
    a: "Owners of financial advisor and wealth management firms with room for more clients and a set client minimum. If you're with a broker-dealer, they check your ads too, and we build that time into the plan.",
  },
  {
    q: "What happens on the call?",
    a: "We look at your firm, your minimum and where your clients come from now, and Ellis shows you the ads he'd make for you. If it's a fit, we go through price and a start date. Either way, you leave with the ad ideas we'd use for your firm.",
  },
];

// The application. Order follows the Haynes application canon:
// Q1 easy and useful on the call, Q2 the direct financial qualifier,
// Q3 onward only what Ellis uses on the call and in follow-up.
export type Question = {
  key: string;
  q: string;
  options: string[];
  /** Asked only when this returns true for the answers so far. */
  onlyIf?: (a: Answers) => boolean;
};

export const QUESTIONS: Question[] = [
  {
    key: "source",
    q: "Where do most of your new clients come from today?",
    options: [
      "Referrals from existing clients",
      "Introductions from CPAs, attorneys or other professionals",
      "Seminars or events",
      "Leads we buy",
      "Online ads we already run",
      "A mix of these",
    ],
  },
  {
    key: "invest",
    q: "Working with Markit costs $6,000 for the first month, then $4,000 a month, plus at least $5,000 a month in ad spend, which is paid to Meta. If the call shows this makes sense for your firm, can you invest that?",
    options: [
      "Yes, we can invest that",
      "Yes, but we'd need to move budget from other marketing",
      "No, that's too expensive",
    ],
  },
  {
    key: "role",
    q: "What's your role at the firm?",
    options: ["Owner or founding advisor", "Partner", "Advisor (not an owner)", "Other"],
  },
  {
    key: "setup",
    q: "How is your firm set up?",
    options: [
      "Independent RIA",
      "Hybrid RIA (also with a broker-dealer)",
      "With a broker-dealer or wirehouse",
      "Other",
    ],
  },
  {
    key: "aum",
    q: "Roughly how much does your firm manage?",
    options: ["Under $50M", "$50M to $150M", "$150M to $500M", "$500M or more"],
  },
  {
    // Under $50M can still qualify on revenue ($50M at a 1% fee is about $500K a year).
    key: "revenue",
    q: "Roughly how much does your firm bring in each year?",
    options: ["Under $500K", "$500K to $1M", "$1M or more"],
    onlyIf: (a) => a.aum === 0,
  },
  {
    key: "minimum",
    q: "What's your typical client minimum?",
    options: ["Under $250K", "$250K to $500K", "$500K to $1M", "$1M or more"],
  },
  {
    key: "goal",
    q: "How many new clients would you like to add in the next 12 months?",
    options: ["Up to 10", "11 to 25", "26 to 50", "More than 50"],
  },
  {
    key: "filming",
    q: "Our videographer comes to your office for a two-hour shoot, twice a month. Can your office host that?",
    options: ["Yes", "Probably, I'd need to check", "No"],
  },
];

export type Answers = Record<string, number>;
export type Route = "fit" | "check" | "out";

// Routing table from 02-application-booking-confirmation.md.
// fit   = books, pixeled (QualifiedApplication + Schedule)
// check = books, never pixeled, flagged for Ellis
// out   = "too expensive", decline screen, never pixeled
export function routeFor(a: Answers): Route {
  if (a.invest === 2) return "out";
  // Qualified = $50M+ managed, or under $50M but $500K+ a year in revenue.
  const aum50Plus = a.aum !== undefined && a.aum >= 1;
  const revenue500Plus = a.aum === 0 && a.revenue !== undefined && a.revenue >= 1;
  return aum50Plus || revenue500Plus ? "fit" : "check";
}

/** Why a "check" booking failed, for the label Ellis sees. */
export function checkReasons(a: Answers): string[] {
  const out: string[] = [];
  if (a.aum === 0 && !(a.revenue !== undefined && a.revenue >= 1)) out.push("under $50M and under $500K a year");
  return out;
}

export function answerText(a: Answers, key: string): string {
  const q = QUESTIONS.find((x) => x.key === key);
  const i = a[key];
  return q && i !== undefined ? q.options[i] : "";
}

/** Is question i asked, given the answers so far? */
export const isAsked = (i: number, a: Answers) => !QUESTIONS[i].onlyIf || QUESTIONS[i].onlyIf!(a);
