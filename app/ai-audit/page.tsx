import type { Metadata } from "next";
import AuditApp from "./AuditApp";
import { liveEngines, ENGINE_LABEL } from "../lib/ai-audit";

// Free AI audit: the front door for Markit Visible (local businesses and small
// firms). Visitors put in their business; the audit asks the AI assistants
// their customers' questions live and shows who gets recommended.
// Copy spec (gated): AutmnOS clients/markit/drafts/2026-12-29-landing-page-ai-audit.md
// Rendered bare (no site header or footer) via BARE_ROUTES in ChromeGate.tsx.

export const metadata: Metadata = {
  title: "Free AI Audit: See Who AI Recommends In Your Town",
  description:
    "Put in your business and see, in about a minute, whether AI assistants recommend you when your customers ask who to call in your town.",
};

const WRAP = "mx-auto w-full px-6 text-center";

const GETS = [
  "Who AI assistants recommend when someone asks for what you do in your town",
  "Whether you're named, where you sit on the list and what they say about you",
  "The spots on your website that stop AI from reading it properly, like missing business details or pages that only load with scripts",
  "What to fix first",
];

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
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(60% 50% at 50% 0%, rgba(0,116,255,0.45) 0%, rgba(0,116,255,0) 70%), radial-gradient(40% 30% at 80% 90%, rgba(110,255,62,0.12) 0%, rgba(110,255,62,0) 70%)",
          }}
        />
        <div className={`${WRAP} relative max-w-[980px] pt-4 pb-16 sm:pb-24`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand-v2/wordmark-white.png" alt="Markit" className="h-5 w-auto mx-auto opacity-90" />
          <p className="mt-5 sm:mt-10 font-mono text-[12px] uppercase tracking-[0.16em] text-[var(--brand-lime)]">
            Free AI audit<span className="hidden sm:inline"> for local businesses and small firms</span>
          </p>
          <h1 className="mx-auto mt-4 max-w-[900px] text-[28px] sm:text-[48px] lg:text-[58px] font-semibold leading-[1.05] tracking-[-0.03em] text-balance">
            See Who AI Recommends When Your Customers Ask Who To Call In Your Town
          </h1>
          <p className="mx-auto mt-4 sm:mt-5 max-w-[680px] text-[15px] sm:text-[18px] leading-relaxed text-white/75 text-balance">
            When someone asks an AI assistant who to hire, it gives back a short list of names. Put in
            your business and in about a minute we&apos;ll show you if you&apos;re on it, and who is
            if you&apos;re not.
          </p>
          <div id="audit" className="mt-6 sm:mt-9 scroll-mt-6">
            <AuditApp />
          </div>
        </div>
      </section>

      {/* ---------- What you get ---------- */}
      <section className="bg-white">
        <div className={`${WRAP} max-w-[900px] py-16 sm:py-20`}>
          <h2 className="text-[28px] sm:text-[38px] font-semibold tracking-[-0.02em]">What You Get</h2>
          <p className="mx-auto mt-4 max-w-[620px] text-[17px] leading-relaxed text-black/70 text-balance">
            If AI gives a customer someone else&apos;s name, that&apos;s the business they hear about.
          </p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {GETS.map((g, i) => (
              <li key={g} className="rounded-2xl border border-[var(--border)] p-5 text-[16px] leading-snug text-center">
                <span className="block font-mono text-[12px] text-[var(--brand-blue)] mb-2">0{i + 1}</span>
                {g}
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-10 max-w-[640px] text-[15px] text-black/60 text-balance">
            Built by Markit, the in-house marketing team in Arizona that builds websites, runs ads and
            makes content for businesses across the US.
          </p>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="bg-[#f5f7f8]">
        <div className={`${WRAP} max-w-[760px] py-16 sm:py-20`}>
          <h2 className="text-[28px] sm:text-[38px] font-semibold tracking-[-0.02em]">How It Works</h2>
          <p className="mt-5 text-[17px] leading-relaxed text-black/75 text-balance">
            We ask the questions your customers ask, like who should I hire for a new roof in Acworth,
            GA, with web search on and your town set as the location. Then we read the answers, pull out
            the businesses they name and check your website the way AI reads it, so you see the names
            picked over you and what on your site is holding you back.
          </p>
          {runsOn && (
            <p className="mt-4 text-[15px] text-black/60">The audit runs on {runsOn} today, with more assistants being added.</p>
          )}
          <p className="mx-auto mt-8 max-w-[680px] text-[15px] leading-relaxed text-black/60 text-balance">
            Who it&apos;s for: local service businesses and small professional firms with a verified
            Google Business Profile, a fixed service area and jobs worth roughly $500 or more. Not for
            multi-location chains or personal injury law.
          </p>
        </div>
      </section>

      {/* ---------- Questions ---------- */}
      <section className="bg-white">
        <div className={`${WRAP} max-w-[700px] py-16 sm:py-20 grid gap-8`}>
          <div>
            <h3 className="text-[20px] font-semibold">Do I Have To Get On A Call?</h3>
            <p className="mt-2 text-[16px] text-black/70">
              No. The audit shows on the page, and you only talk to us if you want help.
            </p>
          </div>
          <div>
            <h3 className="text-[20px] font-semibold">Is This What My Customers See?</h3>
            <p className="mt-2 text-[16px] text-black/70 text-balance">
              It&apos;s a snapshot of what a new customer in your town would get. Each person&apos;s answers
              can differ a little based on their own history, so we ask the way a new customer would.
            </p>
          </div>
          <div>
            <h3 className="text-[20px] font-semibold">Isn&apos;t This Just Another SEO Audit?</h3>
            <p className="mt-2 text-[16px] text-black/70 text-balance">
              No. An SEO audit checks your Google rankings. This asks AI assistants your customers&apos;
              questions and shows you the names they give back, right here on the page.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- Final CTA ---------- */}
      <section className="bg-[var(--brand-blue)] text-white">
        <div className={`${WRAP} max-w-[760px] py-16 sm:py-20`}>
          <h2 className="text-[30px] sm:text-[44px] font-semibold tracking-[-0.02em]">Find Out In About A Minute</h2>
          <a
            href="#audit"
            className="mt-8 inline-flex w-full max-w-[340px] sm:w-auto items-center justify-center gap-3 rounded-full bg-white px-9 py-4 text-[16px] font-semibold text-black transition hover:bg-[var(--brand-lime)]"
          >
            Run My Free AI Audit <span aria-hidden>→</span>
          </a>
          <p className="mt-3 text-[13px] text-white/75">Takes about a minute. No card and no call needed.</p>
        </div>
      </section>

      <footer className="bg-black text-white/60">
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
    </div>
  );
}
