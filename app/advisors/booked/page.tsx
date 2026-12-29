import type { Metadata } from "next";
import { MetaPixel } from "../pixel";
import { ADV_THEME } from "../theme";
import { BREAKOUTS, CONFIRM_VIDEO_ID } from "../videos";
import { INCLUDED, STEPS as STEPS_HOW } from "../content";
import TenYearCalc from "../TenYearCalc";
import VideoSlot from "./VideoSlot";
import ThumbPlayer from "./ThumbPlayer";
import { AcceptInviteDesktop, AcceptInviteMobile } from "./AcceptInvite";

// Confirmation page for the advisor funnel. The application sends people here
// the moment Calendly confirms a booking. Copy source:
// Clients/markit/funnels/financial-advisors/02-application-booking-confirmation.md.
// Rendered bare via BARE_ROUTES in app/components/ChromeGate.tsx. Noindex.
//
// The Schedule pixel event fires in AdvisorApplication (fit bookings only), so
// this page only loads the pixel and never fires its own events: a direct visit
// can't be counted as a booking.

export const metadata: Metadata = {
  title: "You're booked",
  robots: { index: false, follow: false },
};

const STEPS: Array<[string, string]> = [
  [
    "Accept the calendar invite.",
    "Open the invite in your email and click Yes, so the call sits in your calendar. The call link is in there too.",
  ],
  [
    "Have three numbers handy.",
    "Your client minimum, your fee schedule, and how many new clients you want to add this year. We'll use them to work out what one good meeting is worth to your firm.",
  ],
  [
    "Think about the client you'd love ten more of.",
    "What were they worried about before they found you? Those worries become your first ads.",
  ],
];

const WRAP = "mx-auto w-full px-6 text-center";

export default function BookedPage() {
  return (
    <div className="adv">
      <style dangerouslySetInnerHTML={{ __html: ADV_THEME }} />
      <MetaPixel view={false} />

      <section className="on-navy text-white bg-[var(--hero-gradient)]">
        <div className={`${WRAP} max-w-[940px] pt-8 pb-14 md:pt-12 md:pb-20`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand-v2/wordmark-white.png"
            alt="Markit"
            className="h-4 sm:h-5 w-auto mx-auto opacity-90"
          />
          <p className="mt-10 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--adv-brass)]">
            Your call with Ellis is set
          </p>
          <h1 className="mt-4 font-serif text-[34px] sm:text-[50px] leading-[1.05]">
            You&apos;re booked.
          </h1>
          <p className="mx-auto mt-5 max-w-[560px] text-base sm:text-lg leading-relaxed text-white/80">
            The details are in your email. Before we talk, here&apos;s how to
            get the most out of the call.
          </p>
          <p
            style={{ textTransform: "none", letterSpacing: "-0.01em" }}
            className="mx-auto mt-6 max-w-[720px] font-serif text-[20px] sm:text-[26px] leading-[1.2] text-shine text-balance"
          >
            9 Qualified Meetings In 90 Days, Or We Pay For Your Ads Until You Get Them
          </p>
          <p className="mt-10 mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-white/70">
            Start here. Ellis walks you through what happens next.
          </p>
          <div className="mx-auto max-w-[860px] p-1 sm:p-1.5 bg-white/[0.06] border border-[var(--adv-brass)]/40 rounded-[14px]">
            <div className="rounded-[10px] overflow-hidden">
              {CONFIRM_VIDEO_ID ? (
                <ThumbPlayer
                  id={CONFIRM_VIDEO_ID}
                  loop="/advisors/confirm-thumb.mp4"
                  poster="/advisors/confirm-thumb.jpg"
                  title="Watch this before our call"
                />
              ) : (
                <VideoSlot
                  src=""
                  title="Watch this before our call"
                  length="Video from Ellis / about 4 min"
                  large
                />
              )}
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className={`${WRAP} max-w-[720px] py-14 md:py-20`}>
          <ol className="text-left grid gap-px bg-[var(--border)] border border-[var(--border)] rounded-[6px] overflow-hidden">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="bg-white p-5 sm:p-6 flex gap-4">
                <span className="inline-flex items-center justify-center w-8 h-8 shrink-0 bg-[var(--brand-blue)] text-white font-mono text-[12px]">
                  0{i + 1}
                </span>
                <span>
                  <span className="block font-medium">{t}</span>
                  <span className="block mt-1 text-black/65 text-[15px] leading-relaxed">
                    {d}
                  </span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-12">
            <h2 className="font-serif text-[24px] md:text-[30px] leading-tight">
              Accept The Calendar Invite
            </h2>
            <div className="mt-6">
              <AcceptInviteDesktop />
              <AcceptInviteMobile />
            </div>
            <p className="mx-auto mt-5 max-w-[460px] text-sm text-black/55">
              In Outlook the button says Accept. Can&apos;t find the invite?
              Check your spam or promotions folder for an email from Ellis.
            </p>
          </div>
          <p className="mt-10 text-sm text-black/55">
            Can&apos;t make it? Use the reschedule link in your confirmation
            email, so we can find another time.
          </p>
        </div>
      </section>

      <section className="bg-[var(--adv-stone)]">
        <div className={`${WRAP} max-w-[1080px] py-14 md:py-20`}>
          <h2 className="font-serif text-[28px] md:text-[40px] leading-[1.05]">
            Questions you might have before the call.
          </h2>
          <p className="mx-auto mt-4 max-w-[520px] text-base leading-relaxed text-foreground/75">
            Short answers from Ellis, about a minute each. Pick the ones you
            care about.
          </p>
          {/* Phones: one column, each video folded under its question until
              tapped. Larger screens: the grid, every video open. */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-left">
            {BREAKOUTS.filter((b) => b.wistia).map((b) => (
              <figure
                key={b.title}
                className="bg-white border border-[var(--border)] rounded-[6px] overflow-hidden"
              >
                <div className="hidden sm:block">
                  <VideoSlot src={b.wistia} title={b.title} />
                </div>
                <figcaption className="hidden sm:block px-4 py-3 font-serif text-[17px]">
                  {b.title}
                </figcaption>
                <details className="group sm:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 font-serif text-[17px] [&::-webkit-details-marker]:hidden">
                    {b.title}
                    <span aria-hidden className="text-lg text-[var(--adv-brass-ink)] transition-transform duration-300 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <VideoSlot src={b.wistia} title={b.title} />
                </details>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- The detail: moved here from /advisors on 2026-12-28 ---------- */}
      <section className="on-navy bg-[var(--brand-blue)] text-white">
        <div className={`${WRAP} max-w-[1080px] py-14 md:py-20`}>
          <h2 className="font-serif text-[28px] md:text-[40px] leading-[1.05] text-balance">
            Want the detail before we talk? It&apos;s all here.
          </h2>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
            {STEPS_HOW.map((s, i) => (
              <div
                key={s.k}
                className="relative overflow-hidden rounded-[14px] border border-white/15 bg-white/[0.07] px-7 pt-10 pb-9 flex flex-col items-center"
              >
                <span aria-hidden className="absolute inset-x-0 top-0 h-1 bg-[var(--adv-brass)]" />
                <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[var(--adv-brass)] text-[var(--adv-navy-deep)] font-serif text-[22px] leading-none">
                  {i + 1}
                </span>
                <p className="font-serif text-[20px] md:text-[22px] leading-tight mt-6">{s.t}</p>
                <p className="text-[15px] md:text-[16px] text-white/85 mt-4 leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>

          {/* What the prospect sees at step 2, shown with an example minimum. */}
          <div className="mx-auto mt-10 max-w-[560px] bg-white text-black p-7 sm:p-9 rounded-[6px]">
            <p className="eyebrow">The screen your prospects see</p>
            <p className="font-serif text-[18px] mt-3">
              Roughly how much do you have invested today?
            </p>
            <ul className="mt-6 grid gap-2 text-left">
              {(
                [
                  ["Under $500K", false],
                  ["$500K to $1M", false],
                  ["$1M to $3M", true],
                  ["$3M or more", true],
                ] as Array<[string, boolean]>
              ).map(([label, ok]) => (
                <li
                  key={label}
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
        </div>
      </section>

      <section>
        <div className={`${WRAP} max-w-[880px] py-14 md:py-20`}>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Run your own number</p>
          <h2 className="font-serif text-[28px] md:text-[40px] leading-[1.05] mt-4 text-balance">
            What is a new client worth to your firm?
          </h2>
          <p className="mx-auto mt-5 max-w-[540px] text-base leading-relaxed text-foreground/75">
            Put in your own figures. This is your fee on a flat balance, before any market growth.
          </p>
          <div className="mt-10">
            <TenYearCalc />
          </div>
        </div>
      </section>

      <section className="bg-[var(--adv-stone)]">
        <div className={`${WRAP} max-w-[980px] py-14 md:py-20`}>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">What&apos;s included</p>
          <h2 className="font-serif text-[26px] md:text-[36px] leading-[1.1] mt-4 text-balance">
            We book qualified meetings with new clients onto your calendar, from about 4 hours of
            filming a month.
          </h2>
          <ul className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-px bg-[var(--border)] border border-[var(--border)]">
            {INCLUDED.map((item) => (
              <li
                key={item}
                className="bg-white px-5 py-4 sm:px-6 sm:py-6 sm:last:odd:col-span-2 flex sm:flex-col items-start sm:items-center gap-3 text-left sm:text-center text-[15px] leading-relaxed"
              >
                <span className="inline-block w-2 h-2 mt-2 sm:mt-0 shrink-0 bg-[var(--adv-brass)]" aria-hidden />
                <span className="max-w-[340px]">{item}</span>
              </li>
            ))}
          </ul>
          <div className="mx-auto mt-12 max-w-[640px]">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Compliance</p>
            <p className="mt-4 text-base md:text-lg leading-relaxed text-foreground/80">
              Your compliance officer approves everything before it runs. The ads talk about your
              service and never about returns, and you see every script before it&apos;s filmed.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- Proof ---------- */}
      <section className="on-navy bg-[var(--adv-navy-deep)] text-white">
        <div className={`${WRAP} max-w-[860px] py-14 md:py-20`}>
          <div className="mx-auto max-w-[760px] border border-[var(--adv-brass)]/50 px-6 sm:px-12 py-10 sm:py-12">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/65">The promise, in full</p>
            <p
              style={{ textTransform: "none", letterSpacing: "-0.01em" }}
              className="mt-5 font-serif text-[22px] md:text-[30px] leading-[1.15] text-shine text-balance"
            >
              9 Qualified Meetings In 90 Days, Or We Pay For Your Ads Until You Get Them
            </p>
            <p className="mt-5 font-serif text-[20px] md:text-[26px] leading-[1.15] text-balance">
              If we don&apos;t get you there in 90 days, we pay for your ads until you do.
            </p>
            <p className="mx-auto mt-6 max-w-[560px] text-base leading-relaxed text-white/70">
              Qualified means they have at least your minimum to invest, they make the money
              decisions at home, and they show up. Full terms are in your agreement.
            </p>
          </div>
          <p className="mx-auto mt-10 max-w-[620px] text-base leading-relaxed text-white/80">
            In the 2026 Kitces marketing study, the fastest-growing firms got only 25 to 35% of
            their new clients from referrals, compared to 60% or more for everyone else.
          </p>
          <p className="mt-2 text-[13px] text-white/50">Source: Kitces Research, 2026</p>
        </div>
      </section>

      <footer className="bg-[var(--adv-stone)] border-t border-[var(--border)]">
        <div className="mx-auto max-w-[740px] px-6 pt-10 grid gap-4 text-center">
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
        </div>
        <p className="mx-auto max-w-[740px] px-6 py-8 flex justify-center gap-5 text-[13px]">
          <a
            href="/advisors/privacy"
            className="hover-underline text-foreground/70 inline-block py-3"
          >
            Privacy Policy
          </a>
          <a
            href="/advisors/terms"
            className="hover-underline text-foreground/70 inline-block py-3"
          >
            Terms
          </a>
        </p>
      </footer>
    </div>
  );
}
