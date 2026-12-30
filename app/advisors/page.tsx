import type { Metadata } from "next";
import ApplyModal from "./ApplyModal";
import VslPlayer from "./VslPlayer";
import Reveal from "./Reveal";
import { MetaPixel } from "./pixel";
import FunnelTracking from "./FunnelTracking";
import { ADV_THEME } from "./theme";

// Slim VSL page (2026-12-28): headline, video, apply. The education (how it
// works, the screen example, the fee calculator, what's included, compliance)
// moved to /advisors/booked. Copy spec:
// AutmnOS clients/markit/drafts/2026-12-28-landing-page-advisors-slim.md

// Paid-traffic VSL page for financial advisors (Meta ads -> here -> apply -> call).
// Classic VSL funnel layout: one centred column, headline over the video, CTA
// under it, everything stacked and centred below. Styled for the advisor's world
// (navy, brass, stone, Helvetica in caps) rather than Markit's own look: see ./theme.ts.
// Rendered bare (no site header, footer or sticky CTA) via BARE_ROUTES in
// app/components/ChromeGate.tsx. Noindex: it exists for ad traffic only.
//
// Copy source: Clients/markit/funnels/financial-advisors/ in the vault.

export const metadata: Metadata = {
  title: "For Financial Advisors",
  description:
    "Qualified meetings with new clients, booked straight onto your calendar. Facebook and Instagram ads for independent advisory firms, written for your compliance review.",
  robots: { index: false, follow: false },
};

function ApplyCTA({ variant = "navy", pulse = false, reveal = true }: { variant?: "navy" | "brass"; pulse?: boolean; reveal?: boolean }) {
  const styles =
    variant === "brass"
      ? "cta-shine bg-[var(--adv-brass)] text-[var(--adv-navy-deep)] border-[var(--adv-brass)]"
      : "bg-[var(--brand-blue)] text-white border-[var(--brand-blue)]";
  return (
    <div {...(reveal ? { "data-reveal": true } : {})} className="flex flex-col items-center gap-3">
      <a
        href="#apply"
        className={`cta-glow w-full max-w-[340px] sm:w-auto sm:max-w-none inline-flex items-center justify-center gap-3 border px-6 sm:px-10 py-4 sm:py-[18px] text-base sm:text-[17px] font-medium tracking-[0.01em] ${styles} ${pulse ? "cta-pulse" : ""}`}
      >
        Apply To Work With Markit
        <span aria-hidden className="cta-arrow">→</span>
      </a>
      <span className="text-[13px] opacity-65">
        About 2 minutes. You&apos;ll pick a call time at the end.
      </span>
    </div>
  );
}

// Stagger index for data-reveal / .rise (see Reveal.tsx and theme.ts).
const d = (n: number) => ({ "--d": n }) as React.CSSProperties;

const WRAP = "mx-auto w-full px-6 text-center";

export default function AdvisorsPage() {
  return (
    <div className="adv">
      <style dangerouslySetInnerHTML={{ __html: ADV_THEME }} />
      <MetaPixel />
      <FunnelTracking />

      {/* ---------- Hero: headline, video, CTA ---------- */}
      <section className="on-navy relative text-white bg-[var(--hero-gradient)]">
        <div className={`${WRAP} max-w-[1100px] pt-4 sm:pt-6 lg:pt-6 pb-12 sm:pb-16 lg:pb-24 flex flex-col items-center`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand-v2/wordmark-white.png"
            alt="Markit"
            className="order-0 h-4 sm:h-5 lg:h-6 w-auto mx-auto opacity-90"
          />
          <div className="order-0 w-full mx-auto mt-3 sm:mt-4 h-px max-w-[1000px] bg-white/10" aria-hidden />

          <p style={d(0)} className="rise mt-3 sm:mt-5 lg:mt-5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[var(--adv-brass)]">
            For independent advisory firms in Arizona
          </p>
          {/* Title Case (not the page's all-caps headline style). The offer is the
              headline's second line, same size, in brass. */}
          <h1
            style={{ ...d(1), textTransform: "none", letterSpacing: "-0.015em" }}
            className="rise mx-auto mt-2.5 sm:mt-3 max-w-[1060px] font-serif text-[23px] sm:text-[32px] lg:text-[38px] leading-[1.1] text-balance"
          >
            Why You Can&apos;t Plan A Year Around Referrals, And What The Firms{" "}
            <span className="text-shine">Pulling Ahead</span> Do Instead{" "}
            <span className="text-shine block mt-2 sm:mt-2.5 w-fit mx-auto">
              We&apos;ll Get You 9 Qualified Meetings In 90 Days, Or We Pay For Your Ads Until You Get Them
            </span>
          </h1>

          {/* Above the fold (2026-12-29): headline, video and apply button fit one
              screen. The video's width follows the screen height (--fold is the
              room everything else in the hero takes), so short laptop screens get a
              smaller video instead of the button dropping below the fold. */}
          <div
            style={{ ...d(3), maxWidth: "min(1000px, max(400px, calc((100svh - var(--fold)) * 16 / 9)))" }}
            className="rise w-full mx-auto mt-4 sm:mt-5 [--fold:330px] sm:[--fold:455px] lg:[--fold:470px]"
          >
            <p className="mb-2 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--adv-brass)]">
              <span aria-hidden>▶</span> Watch with sound
            </p>
            <div className="p-1 sm:p-1.5 bg-white/[0.06] border border-[var(--adv-brass)]/40 rounded-[14px] shadow-[0_40px_90px_-40px_rgba(0,0,0,0.8)]">
              <VslPlayer />
            </div>
          </div>

          <div style={d(4)} className="rise mt-5 sm:mt-6">
            <ApplyCTA variant="brass" pulse reveal={false} />
          </div>

          <p style={d(5)} className="rise mx-auto mt-8 sm:mt-10 max-w-[680px] text-[15px] sm:text-lg leading-relaxed text-white/80 text-balance">
            Watch this short video before you apply. It shows why referrals alone are hard to plan
            around, how the ads find people at your minimum, and how the right people get onto your
            calendar.
          </p>

          <details style={d(6)} className="rise group mx-auto mt-6 max-w-[640px] text-white/75">
            <summary className="cursor-pointer list-none text-[13px] underline underline-offset-4 decoration-white/30 hover:text-white [&::-webkit-details-marker]:hidden">
              Can&apos;t watch right now? Read the summary
            </summary>
            <p className="mt-3 text-[15px] leading-relaxed">
              Ellis walks through why referrals are hard to plan a year around, how we write, film
              and run your ads with you on camera, how the booking form stops anyone under your
              minimum, and how your compliance officer approves everything before it runs.
            </p>
          </details>
        </div>
      </section>

      {/* ---------- Proof: the promise, compliance, the research ---------- */}
      <section className="bg-[var(--adv-stone)]">
        <div className={`${WRAP} max-w-[1080px] py-14 md:py-20`}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-center">
            <div data-reveal style={d(0)} className="relative overflow-hidden rounded-[14px] border border-[var(--border)] bg-white px-7 pt-9 pb-8">
              <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-[var(--adv-brass)]" />
              <p className="font-serif text-[20px] leading-snug">
                If we don&apos;t get you there in 90 days, we pay for your ads until you do.
              </p>
              <p className="mt-4 text-[15px] leading-relaxed text-foreground/75">
                Qualified means they have at least your minimum to invest, they make the money
                decisions at home, and they show up. Full terms are in your agreement.
              </p>
            </div>
            <div data-reveal style={d(1)} className="relative overflow-hidden rounded-[14px] border border-[var(--border)] bg-white px-7 pt-9 pb-8">
              <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-[var(--adv-brass)]" />
              <p className="font-serif text-[20px] leading-snug">
                Your compliance officer approves every script, ad and page before anything runs.
              </p>
            </div>
            <div data-reveal style={d(2)} className="relative overflow-hidden rounded-[14px] border border-[var(--border)] bg-white px-7 pt-9 pb-8">
              <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-[var(--adv-brass)]" />
              <p className="font-serif text-[20px] leading-snug">
                In the 2026 Kitces marketing study, the fastest-growing firms got only 25 to 35% of
                their new clients from referrals, compared to 60% or more for everyone else.
              </p>
              <p className="mt-4 text-[13px] text-muted">Source: Kitces Research, 2026</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Final CTA (the application itself opens in ApplyModal) ---------- */}
      <section id="apply" className="on-navy bg-[var(--brand-blue)] text-white scroll-mt-4">
        <div className={`${WRAP} max-w-[880px] py-14 md:py-20 lg:py-24`}>
          <h2 data-reveal style={d(1)} className="font-serif text-[30px] md:text-[46px] leading-[1.08] text-balance">
            We book qualified meetings with new clients onto your calendar, from about 4 hours of
            filming a month.
          </h2>
          <div className="mt-10">
            <ApplyCTA variant="brass" />
          </div>
        </div>
      </section>

      {/* ---------- Footer: disclosures only, no exits ---------- */}
      <footer className="bg-[var(--adv-stone)]">
        <div className={`${WRAP} max-w-[740px] py-12 grid gap-4`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand-v2/wordmark-black.png" alt="Markit" className="h-4 w-auto mx-auto opacity-70" />
          <p className="text-[13px] leading-relaxed text-muted">
            Markit (Markiting Agency) is a marketing agency and provides marketing services only.
            Markit holds no investment adviser or broker-dealer registration and gives no
            investment, tax or legal advice. The meeting guarantee applies to qualified meetings as
            defined in your service agreement. It is not a guarantee of new clients, assets or
            revenue.
          </p>
          <p className="text-[13px] leading-relaxed text-muted">
            This site is not a part of the Facebook website or Meta Platforms, Inc. and is not
            endorsed by Facebook in any way. Facebook is a trademark of Meta Platforms, Inc.
          </p>
          <p className="flex justify-center gap-5 text-[13px]">
            <a href="/advisors/privacy" className="hover-underline text-foreground/70 inline-block py-3">
              Privacy Policy
            </a>
            <a href="/advisors/terms" className="hover-underline text-foreground/70 inline-block py-3">
              Terms
            </a>
          </p>
        </div>
      </footer>

      <ApplyModal />
      <Reveal />
    </div>
  );
}
