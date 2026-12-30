"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  QUESTIONS,
  routeFor,
  isAsked,
  type Answers,
} from "./content";
import { readAttribution } from "./attribution";
import { track, metaBrowserIds } from "./pixel";
import { applicationEventIds, scheduleEventId } from "./meta-ids";
import { track as trackStep } from "@vercel/analytics";

// Application and calendar in ONE step (Haynes: splitting them loses about half
// of qualified applicants). One question per screen, contact details last, a
// partial submit to /api/advisor-application, then the Calendly widget inline
// with the contact fields prefilled.
//
// Set NEXT_PUBLIC_ADVISOR_CALENDLY_URL to the 45-minute advisor event. The
// fallback is the existing service enquiry event so the flow works end to end
// before the new event type exists.
const CALENDLY_URL =
  process.env.NEXT_PUBLIC_ADVISOR_CALENDLY_URL ||
  "https://calendly.com/d/cyvj-yx9-mz5/markit-service-enquiry";
const CALENDLY_SCRIPT = "https://assets.calendly.com/assets/external/widget.js";

type Phase = "questions" | "film-city" | "contact" | "calendar" | "booked" | "declined";
type Contact = {
  first_name: string;
  last_name: string;
  firm: string;
  website: string;
  email: string;
  phone: string;
};

const EMPTY_CONTACT: Contact = {
  first_name: "",
  last_name: "",
  firm: "",
  website: "",
  email: "",
  phone: "",
};

declare global {
  interface Window {
    Calendly?: {
      initInlineWidget: (o: { url: string; parentElement: HTMLElement }) => void;
    };
  }
}

function loadCalendly(): Promise<void> {
  return new Promise((resolve) => {
    if (window.Calendly) return resolve();
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${CALENDLY_SCRIPT}"]`);
    const s = existing ?? document.createElement("script");
    s.addEventListener("load", () => resolve(), { once: true });
    if (!existing) {
      s.src = CALENDLY_SCRIPT;
      s.async = true;
      document.body.appendChild(s);
    }
  });
}

const inputCls =
  "w-full rounded-[10px] border border-[var(--border)] bg-white px-4 py-3 text-base text-black placeholder:text-black/35 shadow-[0_1px_2px_rgba(16,24,40,0.06)] transition-shadow focus:outline-none focus:border-[var(--brand-blue)]";

export default function AdvisorApplication() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("questions");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [city, setCity] = useState("");
  const [contact, setContact] = useState<Contact>(EMPTY_CONTACT);
  const [declineEmail, setDeclineEmail] = useState("");
  const [declineSent, setDeclineSent] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const calRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLParagraphElement>(null);
  const route = routeFor(answers);

  const LAST = QUESTIONS.length - 1;
  // Only questions this applicant is asked count (revenue shows for under $50M).
  const total = QUESTIONS.filter((_, i) => isAsked(i, answers)).length;
  const number = QUESTIONS.slice(0, step + 1).filter((_, i) => isAsked(i, answers)).length;
  const progress =
    phase === "questions" ? (number - 1) / total : phase === "film-city" ? (total - 0.5) / total : 1;

  // Move focus to the new screen's heading so keyboard and screen reader users follow along.
  useEffect(() => {
    headRef.current?.focus({ preventScroll: true });
  }, [phase, step]);

  // Drop-off tracking: one Vercel Analytics event per screen reached, once per
  // visit (going back and forward doesn't count twice). Stage names keep the
  // question's fixed position, so "Q06 revenue" is always the revenue question.
  // Vercel dashboard: Analytics, Events, "Application step", break down by stage.
  const seen = useRef(new Set<string>());
  useEffect(() => {
    const stage =
      phase === "questions"
        ? `Q${String(step + 1).padStart(2, "0")} ${QUESTIONS[step].key}`
        : {
            "film-city": "S1 office city",
            contact: "S2 contact details",
            calendar: "S3 calendar",
            booked: "S4 booked",
            declined: "X declined (budget)",
          }[phase];
    if (seen.current.has(stage)) return;
    seen.current.add(stage);
    // Meta gets the two big drop-off points as custom events, for every route:
    // the first question answered, and reaching the contact details screen.
    if (stage.startsWith("Q02")) track("FormStart", true);
    if (stage === "S2 contact details") track("ContactStep", true);
    // Route (fit or check) only means something once all questions are answered.
    trackStep("Application step", phase === "calendar" || phase === "booked" ? { stage, route } : { stage });
  }, [phase, step, route]);

  // Mount the Calendly widget once we reach the calendar screen.
  useEffect(() => {
    if (phase !== "calendar" || !calRef.current) return;
    const el = calRef.current;
    // The advisor event's first custom question (a1) is Phone, so a1 carries the
    // mobile in +1 form. The firm summary already reaches GHL and the hub from
    // the application, so it no longer rides on the booking.
    const digits = contact.phone.replace(/\D/g, "");
    const phone = digits.length === 10 ? `+1${digits}` : digits ? `+${digits}` : "";
    const fields: Record<string, string> = {
      name: `${contact.first_name} ${contact.last_name}`.trim(),
      email: contact.email,
      a1: phone,
      primary_color: "0074ff",
      hide_gdpr_banner: "1",
    };
    // Calendly reads "+" literally, so spaces must be %20 (URLSearchParams uses "+").
    const params = Object.entries(fields)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join("&");
    const url = `${CALENDLY_URL}${CALENDLY_URL.includes("?") ? "&" : "?"}${params}`;
    loadCalendly().then(() => {
      el.innerHTML = "";
      window.Calendly?.initInlineWidget({ url, parentElement: el });
    });
  }, [phase, answers, route, contact]);

  // Calendly posts a message when the booking completes.
  useEffect(() => {
    if (phase !== "calendar") return;
    const onMsg = (e: MessageEvent) => {
      if (!e.origin.includes("calendly.com")) return;
      const data = e.data as
        | { event?: string; payload?: { invitee?: { uri?: string } } }
        | undefined;
      if (data?.event === "calendly.event_scheduled") {
        // Same ID the Calendly webhook gives its server Schedule event.
        const invitee = data.payload?.invitee?.uri;
        if (route === "fit") track("Schedule", false, invitee ? scheduleEventId(invitee) : undefined);
        setPhase("booked");
        // Then on to the confirmation page (videos and prep). Client-side
        // navigation keeps the pixel loaded, so the Schedule event still sends.
        router.push("/advisors/booked");
      }
    };
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [phase, route, router]);

  function choose(i: number) {
    const q = QUESTIONS[step];
    // Drop answers to questions an earlier answer no longer asks (revenue after $50M+).
    const next: Answers = Object.fromEntries(
      Object.entries({ ...answers, [q.key]: i }).filter(([k], _, all) =>
        isAsked(QUESTIONS.findIndex((x) => x.key === k), Object.fromEntries(all)),
      ),
    );
    setAnswers(next);
    setError("");
    if (q.key === "invest" && i === 2) {
      setPhase("declined");
      return;
    }
    if (q.key === "filming") {
      setPhase(i === 2 ? "contact" : "film-city");
      return;
    }
    let n = step + 1;
    while (n < LAST && !isAsked(n, next)) n++;
    setStep(n);
  }

  function back() {
    setError("");
    if (phase === "contact") {
      setPhase(answers.filming === 2 ? "questions" : "film-city");
      if (answers.filming === 2) setStep(LAST);
      return;
    }
    if (phase === "film-city") {
      setPhase("questions");
      setStep(LAST);
      return;
    }
    if (phase === "declined") {
      setPhase("questions");
      setStep(1);
      return;
    }
    let p = step - 1;
    while (p > 0 && !isAsked(p, answers)) p--;
    if (step > 0) setStep(p);
  }

  async function submitContact(e: React.FormEvent) {
    e.preventDefault();
    const c = contact;
    if (!c.first_name.trim() || !c.last_name.trim() || !c.firm.trim()) {
      setError("Please add your name and your firm's name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) {
      setError("That email doesn't look right. Please check it.");
      return;
    }
    if (c.phone.replace(/\D/g, "").length < 10) {
      setError("Please add a mobile number with area code, so Ellis can reach you if anything changes.");
      return;
    }
    setError("");
    setSending(true);
    // One ID per application, shared by the pixel and the server events.
    const eventBase = crypto.randomUUID();
    const ids = applicationEventIds(eventBase);
    let timezone = "";
    try {
      timezone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    } catch {
      /* older browsers: GHL falls back to the account zone */
    }
    // Partial submit: capture the application before the calendar, so a
    // qualified firm that doesn't book is never lost. Never blocks booking.
    try {
      await fetch("/api/advisor-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers,
          route,
          city,
          contact,
          attribution: readAttribution(),
          meta: { eventId: eventBase, timezone, pageUrl: window.location.href, ...metaBrowserIds() },
        }),
      });
    } catch {
      /* booking continues regardless */
    }
    setSending(false);
    // Only ideal-fit applications reach the pixel (02-application-booking-confirmation.md):
    // "check" and "out" never report back, so Meta learns from the right firms only.
    if (route === "fit") {
      track("SubmitApplication", false, ids.submit);
      track("QualifiedApplication", true, ids.qualified);
    }
    setPhase("calendar");
  }

  async function submitDecline(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(declineEmail.trim())) {
      setError("That email doesn't look right. Please check it.");
      return;
    }
    setError("");
    try {
      await fetch("/api/advisor-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attribution: readAttribution(),
          answers,
          route: "out",
          city: "",
          contact: { ...EMPTY_CONTACT, email: declineEmail },
        }),
      });
    } catch {
      /* nothing to recover */
    }
    setDeclineSent(true);
  }

  const showBack = !(phase === "questions" && step === 0) && phase !== "calendar" && phase !== "booked";

  return (
    <div className="adv-form rounded-[16px] bg-white text-black overflow-hidden shadow-[0_24px_60px_-24px_rgba(0,0,0,0.45)]">
      <div className="h-1 bg-[var(--brand-fog)]" aria-hidden>
        <div
          className="h-full bg-[var(--brand-blue)] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>

      <div className="p-6 sm:p-10 lg:p-12">
        <div className="relative flex items-center justify-center gap-4 mb-6 min-h-6">
          <p className="eyebrow">
            {phase === "questions" && `Question ${number} of ${total}`}
            {phase === "film-city" && `Question ${total} of ${total}`}
            {phase === "contact" && "Your details"}
            {phase === "calendar" && "Last step"}
            {phase === "booked" && "Booked"}
            {phase === "declined" && "Thanks"}
          </p>
          {showBack && (
            <button
              type="button"
              onClick={back}
              className="absolute left-0 text-sm text-black/55 hover:text-black"
            >
              ← Back
            </button>
          )}
        </div>

        {phase === "questions" && (
          <fieldset className="text-center">
            <legend className="sr-only">{QUESTIONS[step].q}</legend>
            <p
              ref={headRef}
              tabIndex={-1}
              className="mx-auto font-serif text-[22px] md:text-[26px] leading-snug max-w-2xl outline-none text-balance"
            >
              {QUESTIONS[step].q}
            </p>
            <div className="mx-auto mt-8 grid gap-2.5 max-w-xl text-left">
              {QUESTIONS[step].options.map((o, i) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => choose(i)}
                  aria-pressed={answers[QUESTIONS[step].key] === i}
                  className={`adv-opt group flex items-center justify-between gap-4 rounded-[12px] border bg-white px-5 py-4 text-left text-[16px] leading-snug focus:outline-none focus-visible:ring-4 focus-visible:ring-[var(--brand-blue)]/25 ${
                    answers[QUESTIONS[step].key] === i
                      ? "border-[var(--brand-blue)] bg-[var(--brand-blue)]/[0.06]"
                      : "border-[var(--border)] hover:border-[var(--brand-blue)]"
                  }`}
                >
                  <span>{o}</span>
                  <span
                    aria-hidden
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-black/10 text-[12px] font-medium text-black/40 group-hover:border-[var(--brand-blue)] group-hover:text-[var(--brand-blue)]"
                  >
                    {String.fromCharCode(65 + i)}
                  </span>
                </button>
              ))}
            </div>
          </fieldset>
        )}

        {phase === "film-city" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPhase("contact");
            }}
            className="mx-auto max-w-xl text-center"
          >
            <p
              ref={headRef}
              tabIndex={-1}
              className="font-serif text-[22px] md:text-[26px] leading-snug outline-none"
            >
              Which city and state is your office in?
            </p>
            <p className="mt-3 text-black/60">We use this to plan the videographer&apos;s visits.</p>
            <label htmlFor="adv-city" className="sr-only">
              City and state
            </label>
            <input
              id="adv-city"
              className={`${inputCls} mt-6`}
              placeholder="Scottsdale, AZ"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              autoComplete="address-level2"
            />
            <button
              type="submit"
              className="cta-glow mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--brand-blue)] text-white px-6 py-3.5 text-sm font-medium border border-[var(--brand-blue)]"
            >
              Next <span aria-hidden>→</span>
            </button>
          </form>
        )}

        {phase === "contact" && (
          <form onSubmit={submitContact} noValidate className="mx-auto max-w-2xl text-center">
            <p
              ref={headRef}
              tabIndex={-1}
              className="font-serif text-[22px] md:text-[26px] leading-snug outline-none"
            >
              Where should we send your confirmation?
            </p>
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {(
                [
                  ["first_name", "First name", "given-name", "text"],
                  ["last_name", "Last name", "family-name", "text"],
                  ["firm", "Firm name", "organization", "text"],
                  ["website", "Website", "url", "url"],
                  ["email", "Email", "email", "email"],
                  ["phone", "Mobile", "tel", "tel"],
                ] as const
              ).map(([key, label, ac, type]) => (
                <div key={key} className="flex flex-col gap-1.5">
                  <label htmlFor={`adv-${key}`} className="eyebrow">
                    {label}
                  </label>
                  <input
                    id={`adv-${key}`}
                    type={type}
                    autoComplete={ac}
                    className={inputCls}
                    value={contact[key]}
                    onChange={(e) => setContact((c) => ({ ...c, [key]: e.target.value }))}
                  />
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-black/55">
              Your confirmation goes to your email. Ellis only uses this number if something changes.
            </p>
            {error && (
              <p role="alert" className="mt-4 text-sm text-[#b3320f]">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={sending}
              className="cta-glow mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--brand-blue)] text-white px-6 py-3.5 text-sm font-medium border border-[var(--brand-blue)] disabled:opacity-60"
            >
              {sending ? "One moment" : "See available times"} <span aria-hidden>→</span>
            </button>
          </form>
        )}

        {phase === "calendar" && (
          <div className="text-center">
            <p
              ref={headRef}
              tabIndex={-1}
              className="font-serif text-[22px] md:text-[26px] leading-snug outline-none"
            >
              Pick a time with Ellis
            </p>
            <p className="mx-auto mt-3 text-black/65 max-w-xl">
              45 minutes. We&apos;ll look at your firm, your minimum and your market, and
              you&apos;ll see the ads we&apos;d write for you.
            </p>
            <div
              ref={calRef}
              className="mt-6 -mx-2 sm:mx-0 rounded-xl overflow-hidden"
              style={{ minWidth: "300px", height: "720px" }}
            />
          </div>
        )}

        {phase === "booked" && (
          <div className="mx-auto max-w-2xl text-center">
            <p
              ref={headRef}
              tabIndex={-1}
              className="font-serif text-3xl md:text-4xl leading-[1.1] outline-none"
            >
              You&apos;re booked.
            </p>
            <p className="mt-3 text-black/65">Here&apos;s how to get the most from the call.</p>
            <ol className="mt-8 text-left grid gap-px bg-[var(--border)] border border-[var(--border)] rounded-[6px] overflow-hidden">
              {[
                ["Add it to your calendar.", "The invite and the call link are in your inbox."],
                [
                  "Have three numbers handy.",
                  "Your client minimum, your fee schedule, and how many new clients you want to add this year. We'll use them to work out what one good meeting is worth to your firm.",
                ],
                [
                  "Think about the client you'd most like ten more of.",
                  "What were they asking before they found you? Those questions become your first ads.",
                ],
              ].map(([t, d], i) => (
                <li key={t} className="bg-white p-5 flex gap-4">
                  <span className="inline-flex items-center justify-center w-8 h-8 shrink-0 bg-[var(--brand-blue)] text-white font-mono text-[12px]">
                    0{i + 1}
                  </span>
                  <span>
                    <span className="block font-medium">{t}</span>
                    <span className="block mt-1 text-black/65 text-[15px] leading-relaxed">{d}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-6 text-sm text-black/55">
              Can&apos;t make it? Use the reschedule link in your confirmation email.
            </p>
          </div>
        )}

        {phase === "declined" && (
          <div className="mx-auto max-w-xl text-center">
            <p
              ref={headRef}
              tabIndex={-1}
              className="font-serif text-[22px] md:text-[26px] leading-snug outline-none"
            >
              Thanks for your time.
            </p>
            <p className="mt-4 text-black/70 leading-relaxed">
              Based on your answer, now isn&apos;t the right time to work together, and we&apos;d
              rather tell you that than book a call that doesn&apos;t help you. If your budget
              changes, you can apply again from this page.
            </p>
            {declineSent ? (
              <p className="mt-6 text-sm text-black/60">Got it. We&apos;ll check back in.</p>
            ) : (
              <form onSubmit={submitDecline} noValidate className="mt-8 flex flex-col sm:flex-row gap-3 text-left">
                <label htmlFor="adv-decline-email" className="sr-only">
                  Email
                </label>
                <input
                  id="adv-decline-email"
                  type="email"
                  autoComplete="email"
                  placeholder="Email, if you'd like us to check back in"
                  className={inputCls}
                  value={declineEmail}
                  onChange={(e) => setDeclineEmail(e.target.value)}
                />
                <button
                  type="submit"
                  className="cta-glow shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-black text-white px-6 py-3 text-sm font-medium border border-black"
                >
                  Keep me posted
                </button>
              </form>
            )}
            {error && (
              <p role="alert" className="mt-3 text-sm text-[#b3320f]">
                {error}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
