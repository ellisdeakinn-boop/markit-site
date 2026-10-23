import type { Metadata } from "next";
import { MetaPixel } from "../pixel";
import { ADV_THEME } from "../theme";
import { BREAKOUTS, CONFIRM_VIDEO_SRC } from "../videos";
import VideoSlot from "./VideoSlot";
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
          <div className="mx-auto mt-10 max-w-[860px] p-1 sm:p-1.5 bg-white/[0.06] border border-[var(--adv-brass)]/40 rounded-[14px]">
            <div className="rounded-[10px] overflow-hidden">
              <VideoSlot
                src={CONFIRM_VIDEO_SRC}
                title="Watch this before our call"
                length="Video from Ellis / about 4 min"
                large
              />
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
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
              How to accept the invite
            </p>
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
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-left">
            {BREAKOUTS.map((b) => (
              <figure
                key={b.title}
                className="bg-white border border-[var(--border)] rounded-[6px] overflow-hidden"
              >
                <VideoSlot src={b.src} title={b.title} />
                <figcaption className="px-4 py-3 font-serif text-[17px]">
                  {b.title}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-[var(--adv-stone)] border-t border-[var(--border)]">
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
