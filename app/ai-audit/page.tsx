import type { Metadata } from "next";
import AuditApp from "./AuditApp";
import { Reveal, StickyCta, ChatDemo, AuditButton } from "./Motion";
import { liveEngines, ENGINE_LABEL } from "../lib/ai-audit";
import "./audit.css";

// Style objects go through sx() so no double braces end up in the source.
const sx = (o: React.CSSProperties) => o;

// Free AI audit: the front door for Markit Visible (local businesses and small
// firms). Visitors put in their business; the audit asks the AI assistants
// their customers' questions live and shows who gets recommended.
// Copy spec (gated): AutmnOS clients/markit/drafts/2026-12-29-landing-page-ai-audit.md
// Rendered bare (no site header or footer) via BARE_ROUTES in ChromeGate.tsx.

export const metadata: Metadata = {
  title: "Free AI Audit: Is AI Sending Your Customers To A Competitor?",
  description:
    "Put in your business and see, in about a minute, whether AI assistants recommend you when your customers ask who to call in your town.",
};

const WRAP = "mx-auto w-full px-5 sm:px-6 text-center";

const GETS = [
  "Who AI assistants recommend when someone asks for what you do in your town",
  "Whether you're named, where you sit on the list and what they say about you",
  "The spots on your website that stop AI from reading it properly, like missing business details or pages that only load with scripts",
  "What to fix first",
];

const FAQS: Array<[string, string]> = [
  ["Do I Have To Get On A Call?", "No. The audit shows on the page, and you only talk to us if you want help."],
  [
    "Is This What My Customers See?",
    "It's a snapshot of what a new customer in your town would get. Each person's answers can differ a little based on their own history, so we ask the way a new customer would.",
  ],
  [
    "Isn't This Just Another SEO Audit?",
    "No. An SEO audit checks your Google rankings. This asks AI assistants your customers' questions and shows you the names they give back, right here on the page.",
  ],
];

const CTA =
  "aa-cta inline-flex w-full max-w-[380px] sm:w-auto items-center justify-center gap-3 rounded-full px-10 py-5 text-[18px] font-bold";

function Tick() {
  return (
    <span aria-hidden className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--brand-lime)] text-[11px] font-black text-black">
      ✓
    </span>
  );
}

function Reducer({ dark = false }: { dark?: boolean }) {
  return (
    <p className={`mt-4 flex items-center justify-center gap-2 text-[14px] ${dark ? "text-black/60" : "text-white/85"}`}>
      <Tick /> Takes about a minute. No card and no call needed.
    </p>
  );
}

export default function AiAuditPage() {
  // Read at build time; env changes on Vercel need a redeploy anyway.
  const names = liveEngines().map((e) => ENGINE_LABEL[e]);
  const runsOn = names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names.slice(-1)[0] : names[0];
  return (
    <div className="bg-white text-black">
      {/* ---------- Hero + form ---------- */}
      <section className="relative overflow-hidden bg-black text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={sx({
            background:
              "radial-gradient(70% 55% at 50% 0%, rgba(0,116,255,0.55) 0%, rgba(0,116,255,0) 70%), radial-gradient(45% 35% at 50% 85%, rgba(110,255,62,0.16) 0%, rgba(110,255,62,0) 70%)",
          })}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={sx({
            backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(70% 60% at 50% 30%, #000 0%, transparent 75%)",
            WebkitMaskImage: "radial-gradient(70% 60% at 50% 30%, #000 0%, transparent 75%)",
          })}
        />
        <div className={`${WRAP} relative max-w-[1040px] pt-4 pb-16 sm:pt-5 sm:pb-24`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand-v2/wordmark-white.png" alt="Markit" className="h-5 w-auto mx-auto" />
          <p className="mx-auto mt-3 sm:mt-9 inline-flex items-center gap-2 rounded-full border border-[var(--brand-lime)]/40 bg-[var(--brand-lime)]/10 px-3.5 py-1 sm:px-4 sm:py-1.5 text-[12px] sm:text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--brand-lime)]">
            <span aria-hidden className="h-2 w-2 rounded-full bg-[var(--brand-lime)] animate-pulse" />
            Free AI audit<span className="hidden sm:inline"> for local businesses and small firms</span>
          </p>
          <h1 className="mx-auto mt-3 sm:mt-6 max-w-[980px] text-[27px] sm:text-[54px] lg:text-[66px] font-bold leading-[1.02] tracking-[-0.035em] text-balance">
            When Customers Ask AI Who To Call, Is It <span className="aa-grad">Sending Them To Your Competitor?</span>
          </h1>
          <p className="mx-auto mt-3 sm:mt-6 max-w-[640px] text-[15px] sm:text-[20px] leading-snug sm:leading-relaxed text-white/85 text-balance">
            AI gives back a short list of names. Put in your business and in about a minute we&apos;ll show
            you <strong className="text-white">if you&apos;re on it</strong>, <strong className="text-white">who is if you&apos;re not</strong>, and{" "}
            <strong className="text-[var(--brand-lime)]">the mistakes on your site that keep AI from naming you</strong>.
          </p>
          <div id="audit" className="mt-5 sm:mt-10 scroll-mt-6">
            <AuditApp />
          </div>
        </div>
      </section>

      {/* ---------- What you get ---------- */}
      <section className="bg-white">
        <div className={`${WRAP} max-w-[980px] py-20 sm:py-28`}>
          <Reveal>
            <h2 className="text-[34px] sm:text-[48px] font-bold tracking-[-0.03em]">What You Get</h2>
            <p className="mx-auto mt-5 max-w-[700px] text-[22px] sm:text-[30px] font-semibold leading-tight tracking-[-0.02em] text-balance">
              If AI gives a customer <span className="text-[var(--brand-blue)]">someone else&apos;s name</span>, that&apos;s the business they hear about.
            </p>
          </Reveal>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2">
            {GETS.map((g, i) => (
              <li key={g}>
                <Reveal delay={i * 90} className="h-full">
                  <div className="aa-lift flex h-full flex-col items-center rounded-3xl border-2 border-black/[0.07] bg-white p-7 text-center">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[var(--brand-blue)] text-[20px] font-bold text-white shadow-[0_10px_24px_-8px_rgba(0,116,255,0.7)]">
                      {i + 1}
                    </span>
                    <p className="mt-4 text-[18px] sm:text-[19px] font-semibold leading-snug text-balance">{g}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
          <Reveal className="aa-hide-done">
            <div className="mt-12">
              <AuditButton className={CTA}>
                Run My Free AI Audit <span aria-hidden className="aa-arrow">→</span>
              </AuditButton>
              <Reducer dark />
            </div>
            <p className="mx-auto mt-10 max-w-[640px] text-[15px] text-black/55 text-balance">
              Built by Markit, the in-house marketing team in Arizona that builds websites, runs ads and
              makes content for businesses across the US.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="relative overflow-hidden bg-black text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={sx({ background: "radial-gradient(50% 60% at 80% 50%, rgba(0,116,255,0.35) 0%, rgba(0,116,255,0) 70%)" })}
        />
        <div className="relative mx-auto grid max-w-[1080px] grid-cols-[minmax(0,1fr)] items-center gap-12 px-5 sm:px-6 py-20 sm:py-28 lg:grid-cols-2">
          <Reveal className="text-center">
            <h2 className="text-[34px] sm:text-[48px] font-bold tracking-[-0.03em]">How It Works</h2>
            <p className="mx-auto mt-6 max-w-[520px] text-[17px] sm:text-[19px] leading-relaxed text-white/85 text-balance">
              We ask the questions your customers ask, like{" "}
              <span className="font-semibold text-white">who should I hire for a new roof in Acworth, GA</span>, with
              web search on and your town set as the location. Then we read the answers, pull out the
              businesses they name and check your website the way AI reads it, so you see{" "}
              <span className="font-semibold text-[var(--brand-lime)]">the names picked over you</span> and what on your site is
              holding you back.
            </p>
            {runsOn && (
              <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[14px] text-white/80">
                The audit runs on {runsOn} today, with more assistants being added.
              </p>
            )}
          </Reveal>
          <Reveal delay={150}>
            <ChatDemo engine={runsOn || "AI"} />
          </Reveal>
        </div>
      </section>

      {/* ---------- Fit ---------- */}
      <section className="bg-[#f3f6fa]">
        <div className={`${WRAP} max-w-[820px] py-16 sm:py-20`}>
          <Reveal>
            <div className="rounded-3xl border-2 border-[var(--brand-blue)]/20 bg-white px-6 py-8 sm:px-10">
              <p className="text-[17px] sm:text-[18px] leading-relaxed text-black/80 text-balance">
                <span className="font-bold text-black">Who it&apos;s for:</span> local service businesses and small professional firms with a verified
                Google Business Profile, a fixed service area and jobs worth roughly $500 or more. Not for
                multi-location chains or personal injury law.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- Questions ---------- */}
      <section className="bg-white">
        <div className={`${WRAP} max-w-[760px] py-20 sm:py-24`}>
          <div className="grid gap-4">
            {FAQS.map(([q, a], i) => (
              <Reveal key={q} delay={i * 80}>
                <div className="aa-lift rounded-3xl border-2 border-black/[0.07] px-6 py-6 sm:px-8">
                  <h3 className="text-[20px] sm:text-[22px] font-bold tracking-[-0.01em]">{q}</h3>
                  <p className="mt-2 text-[16px] sm:text-[17px] leading-relaxed text-black/70 text-balance">{a}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Final CTA ---------- */}
      <section id="final-cta" className="aa-hide-done relative overflow-hidden bg-[var(--brand-blue)] text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={sx({ background: "radial-gradient(60% 80% at 50% 100%, rgba(110,255,62,0.35) 0%, rgba(110,255,62,0) 70%)" })}
        />
        <div className={`${WRAP} relative max-w-[820px] py-20 sm:py-28`}>
          <Reveal>
            <h2 className="text-[36px] sm:text-[60px] font-bold leading-[1.02] tracking-[-0.035em]">Find Out In About A Minute</h2>
            <div className="mt-9">
              <AuditButton className={CTA}>
                Run My Free AI Audit <span aria-hidden className="aa-arrow">→</span>
              </AuditButton>
              <Reducer />
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="bg-black text-white/60 pb-20 sm:pb-0">
        <div className={`${WRAP} max-w-[740px] py-10 grid gap-3 text-[13px]`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand-v2/wordmark-white.png" alt="Markit" className="h-4 w-auto mx-auto opacity-70" />
          <p>
            We ask AI assistants through their official tools with web search on. Their answers change
            over time and from person to person. Nobody can guarantee a spot in AI answers.
          </p>
          <p className="flex justify-center gap-5">
            <a href="/legal/privacy" className="hover:text-white inline-block py-3">Privacy Policy</a>
            <a href="/legal/terms" className="hover:text-white inline-block py-3">Terms</a>
          </p>
        </div>
      </footer>

      <StickyCta />
    </div>
  );
}
