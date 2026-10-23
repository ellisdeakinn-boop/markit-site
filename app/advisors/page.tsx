import type { Metadata } from "next";
import ApplyModal from "./ApplyModal";
import TenYearCalc from "./TenYearCalc";
import VslPlayer from "./VslPlayer";
import StickyApply from "./StickyApply";
import Reveal from "./Reveal";
import { MetaPixel } from "./pixel";
import { ADV_THEME } from "./theme";
import { FAQ, INCLUDED, STEPS } from "./content";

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
    "Qualified meetings with new clients, booked straight onto your calendar. Facebook and Instagram ads for financial advisor and wealth management firms, written for your compliance review.",
  robots: { index: false, follow: false },
};

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p
      data-reveal
      className={`font-mono text-[11px] uppercase tracking-[0.14em] inline-flex items-center justify-center gap-3 ${
        light ? "text-white/65" : "text-muted"
      }`}
    >
      <span className="adv-rule inline-block w-6 h-px bg-[var(--adv-brass)]" aria-hidden />
      {children}
      <span className="adv-rule inline-block w-6 h-px bg-[var(--adv-brass)]" aria-hidden />
    </p>
  );
}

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
        Apply to work with Markit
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

const H2 = "font-serif text-[28px] md:text-[42px] leading-[1.05] text-balance";
const WRAP = "mx-auto w-full px-6 text-center";

export default function AdvisorsPage() {
  return (
    <div className="adv">
      <style dangerouslySetInnerHTML={{ __html: ADV_THEME }} />
      <MetaPixel />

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

          <p style={d(0)} className="rise order-1 mt-3 sm:mt-5 lg:mt-5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] text-[var(--adv-brass)]">
            For financial advisor and wealth management firms
          </p>
          {/* Title Case (not the page's all-caps headline style), sized so the
              whole headline ends inside the top third of the screen on desktop
              and on a phone. */}
          <h1
            style={{ ...d(1), textTransform: "none", letterSpacing: "-0.015em" }}
            className="rise order-2 mx-auto mt-2.5 sm:mt-3 max-w-[1060px] font-serif text-[20px] sm:text-[28px] lg:text-[34px] leading-[1.14] text-balance"
          >
            We&apos;ll Book Qualified Meetings With New Clients{" "}
            <span className="text-shine">Onto Your Calendar</span>, From Just 4 Hours Of
            Filming A Month.{" "}
            <span className="text-shine block mt-1 sm:mt-1.5 w-fit mx-auto">
              Or We&apos;ll Pay For Your Ads Until We Do.
            </span>
          </h1>
          <p style={d(2)} className="rise order-5 sm:order-3 mx-auto mt-7 max-w-[700px] text-[15px] sm:text-lg md:text-xl leading-relaxed text-white/80 text-balance">
            We turn that footage into Facebook and Instagram ads, check everyone against your minimum,
            and send only the right people your way. All of it written for your compliance review.
          </p>

          <div style={d(3)} className="rise order-3 sm:order-4 w-full mx-auto mt-6 sm:mt-10 lg:mt-12 max-w-[940px] p-1 sm:p-1.5 bg-white/[0.06] border border-[var(--adv-brass)]/40 rounded-[14px] shadow-[0_40px_90px_-40px_rgba(0,0,0,0.8)]">
            <VslPlayer />
          </div>

          <div style={d(4)} className="rise order-4 sm:order-5 mt-7 sm:mt-10 lg:mt-12">
            <ApplyCTA variant="brass" pulse reveal={false} />
          </div>
        </div>
      </section>

      {/* ---------- Where growth comes from ---------- */}
      <section>
        <div className={`${WRAP} max-w-[800px] py-14 md:py-20 lg:py-28`}>
          <Eyebrow>Where growth comes from</Eyebrow>
          <h2 data-reveal style={d(1)} className={`${H2} mt-6`}>
            You can&apos;t <span className="text-[var(--adv-brass-ink)]">schedule</span> a referral.
          </h2>
          <div data-reveal style={d(2)} className="mx-auto mt-8 max-w-[600px] grid gap-4 text-base md:text-lg leading-relaxed text-foreground/80">
            <p>
              Your best clients probably came from other clients. Referrals arrive warm and they
              tend to stay.
            </p>
            <p>
              They&apos;re also hard to plan a year around. A strong quarter gets followed by a
              slow one, and the slow one has nothing to do with the quality of your advice.
            </p>
            <p>
              If your firm has room for more clients than it has right now, this is a second source
              you can plan around.
            </p>
          </div>
          <div className="mt-9 md:mt-12">
            <ApplyCTA />
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="on-navy bg-[var(--brand-blue)] text-white">
        <div className={`${WRAP} max-w-[1080px] py-14 md:py-20 lg:py-28`}>
          <Eyebrow light>How it works</Eyebrow>
          <h2 data-reveal style={d(1)} className={`${H2} mt-6`}>
            The ad finds them. The form screens them. Your calendar fills.
          </h2>

          {/* Three raised step cards: brass top bar, numbered badge, larger type. */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
            {STEPS.map((s, i) => (
              <div
                key={s.k}
                data-reveal
                style={d(i)}
                className="lift relative overflow-hidden rounded-[14px] border border-white/15 bg-white/[0.07] px-7 pt-10 pb-9 flex flex-col items-center shadow-[0_24px_50px_-28px_rgba(0,0,0,0.75)] hover:-translate-y-1 hover:border-[var(--adv-brass)]/60 transition-[transform,border-color] duration-300"
              >
                <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-[var(--adv-brass)]" />
                <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[var(--adv-brass)] text-[var(--adv-navy-deep)] font-serif text-[22px] leading-none shadow-[0_0_0_6px_rgba(198,161,91,0.18)]">
                  {i + 1}
                </span>
                <p className="font-serif text-[20px] md:text-[22px] leading-tight mt-6">{s.t}</p>
                <p className="text-[15px] md:text-[16px] text-white/85 mt-4 leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>

          {/* What the prospect sees at step II, shown with an example minimum. */}
          <div data-reveal className="mx-auto mt-10 max-w-[560px] bg-white text-black p-7 sm:p-9 rounded-[6px]">
            <p className="eyebrow">The screen your prospects see</p>
            <p className="font-serif text-[18px] mt-3">
              Roughly how much do you have invested today?
            </p>
            <ul className="mt-6 grid gap-2 text-left">
              {[
                ["Under $500K", false],
                ["$500K to $1M", false],
                ["$1M to $3M", true],
                ["$3M or more", true],
              ].map(([label, ok]) => (
                <li
                  key={label as string}
                  className={`flex items-center justify-between gap-4 rounded-[4px] border px-4 py-3 text-[15px] ${
                    ok ? "border-[var(--brand-blue)]" : "border-[var(--border)] text-black/45"
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`font-mono text-[10px] uppercase tracking-[0.1em] ${
                      ok ? "text-[var(--brand-blue)]" : "text-black/40"
                    }`}
                  >
                    {ok ? "Books a time" : "No booking"}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-black/55 mt-4">
              Example set at a $1M minimum. Yours uses your firm&apos;s number.
            </p>
          </div>

          <div className="mt-9 md:mt-12">
            <ApplyCTA variant="brass" />
          </div>
        </div>
      </section>

      {/* ---------- The ten-year number ---------- */}
      <section className="bg-[var(--adv-stone)]">
        <div className={`${WRAP} max-w-[880px] py-14 md:py-20 lg:py-28`}>
          <Eyebrow>Run your own number</Eyebrow>
          <h2 data-reveal style={d(1)} className={`${H2} mt-6`}>What is one new client worth to your firm?</h2>
          <p data-reveal style={d(2)} className="mx-auto mt-6 max-w-[540px] text-base md:text-lg leading-relaxed text-foreground/75">
            Put in your own figures. This is your fee on a flat balance, before any market growth.
          </p>
          <div data-reveal className="mt-10">
            <TenYearCalc />
          </div>
          <div className="mt-9 md:mt-12">
            <ApplyCTA />
          </div>
        </div>
      </section>

      {/* ---------- What's included ---------- */}
      <section>
        <div className={`${WRAP} max-w-[980px] py-14 md:py-20 lg:py-28`}>
          <Eyebrow>What&apos;s included</Eyebrow>
          <h2 data-reveal style={d(1)} className={`${H2} mt-6`}>From the first script to the booked meeting.</h2>
          <ul className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-px bg-[var(--border)] border border-[var(--border)]">
            {INCLUDED.map((item, i) => (
              <li key={item} data-reveal style={d(i % 2 + Math.floor(i / 2))} className="bg-background px-5 py-4 sm:px-6 sm:py-7 flex sm:flex-col items-start sm:items-center gap-3 text-left sm:text-center text-[15px] leading-relaxed">
                <span className="inline-block w-2 h-2 mt-2 sm:mt-0 shrink-0 bg-[var(--adv-brass)]" aria-hidden />
                <span className="max-w-[340px]">{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-9 md:mt-12">
            <ApplyCTA />
          </div>
        </div>
      </section>

      {/* ---------- Guarantee ---------- */}
      <section className="on-navy bg-[var(--adv-navy-deep)] text-white">
        <div className={`${WRAP} max-w-[860px] py-14 md:py-20 lg:py-28`}>
          <Eyebrow light>Our guarantee</Eyebrow>
          <div data-reveal style={d(1)} className="mx-auto mt-8 max-w-[760px] border border-[var(--adv-brass)]/50 px-6 sm:px-12 py-10 sm:py-12">
            <h2 className={`${H2}`}>
              <span className="text-[var(--adv-brass)]">Nine qualified meetings</span> in 90 days.
              If we don&apos;t, you stop paying us, and we keep working out of our own pocket until you
              get them.
            </h2>
            <p className="mx-auto mt-6 max-w-[560px] text-base leading-relaxed text-white/70">
              Qualified means three things. They have at least your minimum to invest, they make
              the money decisions at home, and they show up. Full terms are in your agreement.
            </p>
          </div>
          <div className="mt-9 md:mt-12">
            <ApplyCTA variant="brass" />
          </div>
        </div>
      </section>

      {/* ---------- Compliance ---------- */}
      <section>
        <div className={`${WRAP} max-w-[800px] py-14 md:py-20 lg:py-28`}>
          <Eyebrow>Compliance</Eyebrow>
          <h2 data-reveal style={d(1)} className={`${H2} mt-6`}>Built for your compliance review.</h2>
          <p data-reveal style={d(2)} className="mx-auto mt-8 max-w-[600px] text-base md:text-lg leading-relaxed text-foreground/80">
            Your compliance officer approves everything before it runs. Every ad is written to the
            SEC Marketing Rule. The ads talk about your service and never about returns, and
            testimonials only appear with the disclosures the rule requires. You see every script
            before it&apos;s filmed.
          </p>
          <div className="mt-9 md:mt-12">
            <ApplyCTA />
          </div>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="bg-[var(--adv-stone)]">
        <div className={`${WRAP} max-w-[740px] py-14 md:py-20 lg:py-28`}>
          <Eyebrow>Quick answers</Eyebrow>
          <h2 data-reveal style={d(1)} className={`${H2} mt-6`}>Questions firms ask first.</h2>
          <div className="mt-10 border-t border-[var(--border)]">
            {FAQ.map((f, i) => (
              <details key={f.q} data-reveal style={d(i)} className="group border-b border-[var(--border)]">
                <summary className="relative flex cursor-pointer list-none items-center justify-center px-10 py-6 font-serif text-[17px] md:text-[19px] [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span
                    aria-hidden
                    className="absolute right-2 text-lg text-[var(--adv-brass-ink)] transition-transform duration-300 group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mx-auto pb-6 -mt-2 max-w-[580px] text-base leading-relaxed text-foreground/75">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
          <div className="mt-9 md:mt-12">
            <ApplyCTA />
          </div>
        </div>
      </section>

      {/* ---------- Final CTA (the application itself opens in ApplyModal) ---------- */}
      <section id="apply" className="on-navy bg-[var(--brand-blue)] text-white scroll-mt-4">
        <div className={`${WRAP} max-w-[880px] py-14 md:py-20 lg:py-28`}>
          <Eyebrow light>Apply</Eyebrow>
          <h2 data-reveal style={d(1)} className="font-serif text-[34px] md:text-[50px] leading-[1.04] mt-6 text-balance">
            See the ads we&apos;d write for your firm.
          </h2>
          <p data-reveal style={d(2)} className="mx-auto mt-6 max-w-[540px] text-base md:text-lg leading-relaxed text-white/80">
            Eight quick questions, then pick a time. The call is 45 minutes with Ellis, and
            we&apos;ll look at your firm, your minimum and your market.
          </p>
          <div data-reveal style={d(3)} className="mt-8 flex flex-col items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/advisors/ellis-headshot.jpg"
              alt="Ellis Deakin"
              className="w-20 h-20 rounded-full object-cover object-[50%_22%] border border-[var(--adv-brass)]"
            />
            <p className="text-sm text-white/75 max-w-[380px] leading-relaxed">
              <span className="text-white font-medium">Ellis Deakin</span>, co-founder. Spent six
              years in the Navy, then left to build marketing systems that move money.
            </p>
          </div>
          <div className="mt-10">
            <ApplyCTA variant="brass" />
          </div>
        </div>
      </section>

      {/* ---------- Footer: disclosures only, no exits ---------- */}
      <footer className="bg-[var(--adv-stone)]">
        <div className={`${WRAP} max-w-[740px] py-12 pb-28 md:pb-12 grid gap-4`}>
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

      <StickyApply />
      <ApplyModal />
      <Reveal />
    </div>
  );
}
