"use client";

import { useEffect, useRef, useState } from "react";
import BookingWidget from "./BookingWidget";

// Style objects go through sx() so no double braces end up in the source.
const sx = (o: React.CSSProperties) => o;

type EngineId = "chatgpt" | "gemini" | "claude";
const LABEL: Record<EngineId, string> = { chatgpt: "ChatGPT", gemini: "Google Gemini", claude: "Claude" };

type Result = {
  engines: EngineId[];
  questions: Array<{
    question: string;
    kind: "recommend" | "brand";
    byEngine: Partial<Record<EngineId, { named: boolean; position: number | null; others: string[] }>>;
  }>;
  hits: number;
  total: number;
  instead: Array<{ name: string; count: number }>;
  described: Array<{ engine: EngineId; text: string }>;
  sources: string[];
  site: Array<{ label: string; ok: boolean; detail: string; fix: string }>;
  siteScore: number | null;
};

const FIELD =
  "w-full rounded-2xl border-2 border-black/10 bg-[#f4f6f9] px-5 py-3.5 sm:py-4 text-[17px] font-medium text-black placeholder:text-black/40 outline-none transition focus:border-[var(--brand-blue)] focus:bg-white focus:shadow-[0_0_0_5px_rgba(0,116,255,0.15)]";
const FIELD_BAD = " !border-[#ff5a5a] !bg-[#fff4f4]";
const BTN = "aa-cta inline-flex w-full items-center justify-center gap-3 rounded-full px-8 py-4 sm:py-5 text-[18px] font-bold";

const LOADING_LINES = [
  "Asking AI now",
  "Reading who they recommend",
  "Checking your website the way AI reads it",
  "Pulling it all together",
];

const STEP_NAMES = ["business", "service", "contact"] as const;

function Tick() {
  return (
    <span aria-hidden className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--brand-lime)] text-[11px] font-black text-black">
      ✓
    </span>
  );
}

export default function AuditApp() {
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ business: "", website: "", service: "", city: "", state: "", firstName: "", email: "", phone: "" });
  const [phase, setPhase] = useState<"form" | "loading" | "done">("form");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [tick, setTick] = useState(0);
  const [interest, setInterest] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [bad, setBad] = useState<string[]>([]);
  const [shake, setShake] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (phase !== "loading") return;
    const t = setInterval(() => setTick((n) => n + 1), 9000);
    return () => clearInterval(t);
  }, [phase]);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setF({ ...f, [k]: e.target.value });
    if (bad.includes(k)) setBad(bad.filter((b) => b !== k));
  };

  // Which required fields on this step are still empty or wrong.
  function missing(): string[] {
    if (step === 0) return f.business.trim().length > 1 ? [] : ["business"];
    if (step === 1) return (["service", "city", "state"] as const).filter((k) => !f[k].trim());
    const m: string[] = [];
    if (!f.firstName.trim()) m.push("firstName");
    if (!/^\S+@\S+\.\S+$/.test(f.email)) m.push("email");
    return m;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const m = missing();
    if (m.length) {
      // Show exactly what's left instead of a dead button.
      setBad(m);
      setShake((n) => n + 1);
      window.setTimeout(() => formRef.current?.querySelector<HTMLInputElement>(`#${m[0]}`)?.focus(), 0);
      return;
    }
    setBad([]);
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    setError("");
    setPhase("loading");
    setTick(0);
    try {
      const r = await fetch("/api/ai-audit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
      // A timed-out function returns non-JSON: show the plain line, never a parse error.
      const j = await r.json().catch(() => ({ ok: false, error: "" }));
      if (!j.ok || !j.result?.total) throw new Error(j.error || "Something went wrong running the audit. Please try again.");
      setResult(j.result);
      setPhase("done");
      // Tells the sticky bar to stay away once the visitor has their audit.
      document.body.dataset.aaDone = "1";
      requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Something went wrong running the audit. Please try again.");
      setPhase("form");
    }
  }

  async function wantHelp() {
    setInterest("sending");
    try {
      const r = await fetch("/api/ai-audit/interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: f.email, business: f.business, phone: f.phone,
          firstName: f.firstName, service: f.service, city: f.city, state: f.state,
        }),
      });
      setInterest(r.ok ? "sent" : "failed");
    } catch {
      setInterest("failed");
    }
  }

  const cls = (k: string) => FIELD + (bad.includes(k) ? FIELD_BAD : "");

  if (phase === "loading") {
    const at = Math.min(tick, LOADING_LINES.length - 1);
    return (
      <div className="aa-ring mx-auto max-w-[540px]">
        <div className="bg-white px-6 py-10 sm:px-10 text-black" role="status" aria-live="polite">
          <div className="mx-auto h-14 w-14 rounded-full border-[5px] border-black/10 border-t-[var(--brand-blue)] animate-spin" aria-hidden />
          <p className="mt-6 text-[22px] font-bold tracking-[-0.01em]">{LOADING_LINES[at]}</p>
          <div className="mx-auto mt-5 h-2.5 w-full max-w-[360px] overflow-hidden rounded-full bg-black/10" aria-hidden>
            <div className="aa-bar h-full rounded-full bg-gradient-to-r from-[var(--brand-blue)] to-[var(--brand-lime)]" />
          </div>
          <ul className="mx-auto mt-6 grid max-w-[360px] gap-2 text-left" aria-hidden>
            {LOADING_LINES.map((l, i) => (
              <li key={l} className={`flex items-center gap-3 text-[15px] transition ${i <= at ? "text-black" : "text-black/35"}`}>
                <span
                  className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[12px] font-black ${
                    i < at ? "bg-[var(--brand-lime)] text-black" : i === at ? "bg-[var(--brand-blue)] text-white animate-pulse" : "bg-black/10 text-black/40"
                  }`}
                >
                  {i < at ? "✓" : i + 1}
                </span>
                {l}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[14px] font-medium text-black/60">This takes about a minute, so keep this page open.</p>
        </div>
      </div>
    );
  }

  if (phase === "done" && result) return <ResultView r={result} f={f} top={top} interest={interest} onHelp={wantHelp} />;

  return (
    <div className="aa-ring mx-auto max-w-[540px]">
      <form
        ref={formRef}
        onSubmit={submit}
        noValidate
        key={`shake-${shake}`}
        className={`bg-white p-4 sm:p-8 text-left text-black ${shake ? "aa-shake" : ""}`}
      >
        <ol className="flex items-center justify-center" aria-label={`Step ${step + 1} of 3`}>
          {[0, 1, 2].map((i) => (
            <li key={i} className="flex items-center">
              <span
                className={`grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-full text-[14px] sm:text-[15px] font-bold transition-all duration-300 ${
                  i < step
                    ? "bg-[var(--brand-lime)] text-black"
                    : i === step
                      ? "bg-[var(--brand-blue)] text-white shadow-[0_0_0_6px_rgba(0,116,255,0.18)]"
                      : "bg-black/[0.07] text-black/40"
                }`}
              >
                {i < step ? "✓" : i + 1}
              </span>
              {i < 2 && (
                <span className="mx-2 h-1 w-10 sm:w-14 overflow-hidden rounded-full bg-black/[0.07]">
                  <span className={`block h-full bg-[var(--brand-lime)] transition-all duration-500 ${i < step ? "w-full" : "w-0"}`} />
                </span>
              )}
            </li>
          ))}
        </ol>
        <p className="mt-1.5 sm:mt-2 text-center text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.12em] text-black/45">Step {step + 1} of 3</p>

        <div key={STEP_NAMES[step]} className="aa-step">
          {step === 0 && (
            <fieldset className="mt-3 sm:mt-4 grid gap-3">
              <legend className="mb-2 sm:mb-3 w-full text-center text-[20px] sm:text-[24px] font-bold tracking-[-0.02em]">What&apos;s your business called?</legend>
              <label className="sr-only" htmlFor="business">Business name</label>
              <input id="business" className={cls("business")} placeholder="Business name" value={f.business} onChange={set("business")} autoComplete="organization" autoFocus />
              <label className="sr-only" htmlFor="website">Website (optional)</label>
              <input id="website" className={FIELD} placeholder="Website (optional)" value={f.website} onChange={set("website")} inputMode="url" autoComplete="url" />
            </fieldset>
          )}
          {step === 1 && (
            <fieldset className="mt-3 sm:mt-4 grid gap-3">
              <legend className="mb-2 sm:mb-3 w-full text-center text-[20px] sm:text-[24px] font-bold tracking-[-0.02em]">What do you do, and where?</legend>
              <label className="sr-only" htmlFor="service">What you do</label>
              <input id="service" className={cls("service")} placeholder="What you do (like roofer, family dentist, med spa)" value={f.service} onChange={set("service")} autoFocus />
              <div className="grid grid-cols-[1fr_104px] gap-3">
                <label className="sr-only" htmlFor="city">Town or city</label>
                <input id="city" className={cls("city")} placeholder="Town or city" value={f.city} onChange={set("city")} autoComplete="address-level2" />
                <label className="sr-only" htmlFor="state">State</label>
                <input id="state" className={cls("state")} placeholder="State" value={f.state} onChange={set("state")} autoComplete="address-level1" maxLength={20} />
              </div>
            </fieldset>
          )}
          {step === 2 && (
            <fieldset className="mt-3 sm:mt-4 grid gap-3">
              <legend className="mb-2 sm:mb-3 w-full text-center text-[20px] sm:text-[24px] font-bold tracking-[-0.02em]">Where can we reach you?</legend>
              <label className="sr-only" htmlFor="firstName">First name</label>
              <input id="firstName" className={cls("firstName")} placeholder="First name" value={f.firstName} onChange={set("firstName")} autoComplete="given-name" autoFocus />
              <label className="sr-only" htmlFor="email">Email</label>
              <input id="email" type="email" className={cls("email")} placeholder="Email" value={f.email} onChange={set("email")} autoComplete="email" />
              <label className="sr-only" htmlFor="phone">Mobile (optional)</label>
              <input id="phone" type="tel" className={FIELD} placeholder="Mobile (optional)" value={f.phone} onChange={set("phone")} autoComplete="tel" aria-describedby="sms-consent" />
              <p id="sms-consent" className="text-center text-[11.5px] leading-relaxed text-black/50">
                By adding your number you agree Markit can text you about your audit and our services. Message
                frequency varies. Message and data rates may apply. Reply HELP for help or STOP to opt out. Agreeing isn&apos;t a condition of buying anything.{" "}
                <a href="/legal/privacy" className="underline hover:text-black">Privacy Policy</a> and{" "}
                <a href="/legal/terms" className="underline hover:text-black">Terms</a>.
              </p>
            </fieldset>
          )}
        </div>

        {error && (
          <p className="mt-4 rounded-xl bg-[#fff1f1] px-4 py-3 text-center text-[14px] font-medium text-[#c0392b]" role="alert">
            {error}
          </p>
        )}

        <div className="mt-4 sm:mt-5 flex flex-col items-center gap-2">
          <button type="submit" className={BTN}>
            {step < 2 ? "Next" : "Run My Free AI Audit"} <span aria-hidden className="aa-arrow">→</span>
          </button>
          <p className="mt-1 flex items-center justify-center gap-2 text-center text-[14px] font-medium text-black/60">
            <Tick />
            {step < 2 ? "Takes about a minute. No card and no call needed." : "Your audit shows up right here on the page."}
          </p>
          {step > 0 && (
            <button
              type="button"
              onClick={() => {
                setBad([]);
                setStep(step - 1);
              }}
              className="text-[14px] font-medium text-black/50 underline underline-offset-4 py-1.5 hover:text-black"
            >
              Back
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function ResultView({
  r,
  f,
  top,
  interest,
  onHelp,
}: {
  r: Result;
  f: { business: string; city: string; service: string; phone: string; firstName: string; email: string };
  top: React.RefObject<HTMLDivElement | null>;
  interest: "idle" | "sending" | "sent" | "failed";
  onHelp: () => void;
}) {
  const names = r.engines.map((e) => LABEL[e]);
  const assistants = names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names.slice(-1)[0] : names[0];
  // Name the assistant when only one answered, so the result never overclaims.
  const who = names.length === 1 ? names[0] : "AI";
  const firstFix = r.site.find((c) => !c.ok);
  const named = r.hits > 0;
  return (
    <div ref={top} className="aa-step mx-auto max-w-[780px] scroll-mt-6 text-center">
      <div className="aa-ring">
        <div className="bg-white px-6 py-10 sm:px-10 text-black">
          <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-black/50">{f.business}</p>
          <p className="mt-4 text-[32px] sm:text-[46px] font-bold leading-[1.05] tracking-[-0.03em] text-balance">
            {named ? (
              <>{who} named you in <span className="text-[var(--brand-blue)]">{r.hits} of {r.total}</span> answers.</>
            ) : (
              <>{who} didn&apos;t name you in any of the <span className="text-[#e5484d]">{r.total}</span> answers.</>
            )}
          </p>
          {r.siteScore !== null && (
            <div className="mx-auto mt-6 max-w-[420px]">
              <div className="h-3 overflow-hidden rounded-full bg-black/10" aria-hidden>
                <div
                  className={`h-full rounded-full ${r.siteScore >= 70 ? "bg-[var(--brand-lime)]" : r.siteScore >= 40 ? "bg-[#ffb224]" : "bg-[#e5484d]"}`}
                  style={sx({ width: `${Math.max(4, r.siteScore)}%` })}
                />
              </div>
              <p className="mt-2 text-[15px] font-medium text-black/70">Your website scored {r.siteScore} out of 100 for how well AI can read it.</p>
            </div>
          )}
          {firstFix && (
            <div className="mx-auto mt-6 max-w-[560px] rounded-2xl border-2 border-[#ffb224] bg-[#fff8e8] px-5 py-4 text-[16px] leading-relaxed">
              <span className="block text-[13px] font-bold uppercase tracking-[0.12em] text-[#b26b00]">Fix This First</span>
              <span className="mt-1 block font-medium">{firstFix.label}: {firstFix.fix}</span>
            </div>
          )}
        </div>
      </div>

      {r.instead.length > 0 && (
        <div className="mt-12">
          <h2 className="text-[26px] sm:text-[30px] font-bold tracking-[-0.02em]">Who It Recommended Instead</h2>
          <ol className="mt-5 grid gap-2.5">
            {r.instead.map((b, i) => (
              <li key={b.name} className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/[0.06] px-5 py-4 text-left">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-[15px] font-bold text-black">{i + 1}</span>
                <span className="flex flex-1 flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <span className="text-[17px] font-semibold leading-snug">{b.name}</span>
                  <span className="text-[14px] text-white/60">named in {b.count} answer{b.count === 1 ? "" : "s"}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="mt-12">
        <h2 className="text-[26px] sm:text-[30px] font-bold tracking-[-0.02em]">Questions We Asked</h2>
        <p className="mt-2 text-[15px] text-white/65">The first 2 questions count toward your score. The last one checks what AI says about you.</p>
        <div className="mt-5 grid gap-2.5">
          {r.questions.map((q) => (
            <div key={q.question} className="rounded-2xl border border-white/15 bg-white/[0.04] px-5 py-4">
              <p className="text-[17px] font-medium">&ldquo;{q.question}&rdquo;</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {r.engines.map((e) => {
                  const v = q.byEngine[e];
                  if (!v) return null;
                  // The brand question has their name in it, so "named you" means nothing there.
                  if (q.kind === "brand") {
                    const said = r.described.some((d) => d.engine === e);
                    return (
                      <span key={e} className="rounded-full bg-white/15 px-3.5 py-1.5 text-[14px] font-semibold text-white/85">
                        {LABEL[e]}: {said ? "described you" : "had nothing on you"}
                      </span>
                    );
                  }
                  return (
                    <span
                      key={e}
                      className={`rounded-full px-3.5 py-1.5 text-[14px] font-semibold ${v.named ? "bg-[var(--brand-lime)] text-black" : "bg-[#e5484d]/20 text-[#ff9b9e]"}`}
                    >
                      {LABEL[e]}: {v.named ? (v.position ? `named you #${v.position}` : "named you") : "didn't name you"}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {r.described.length > 0 && (
        <div className="mt-12">
          <h2 className="text-[26px] sm:text-[30px] font-bold tracking-[-0.02em]">What AI Says About You</h2>
          {r.described.map((d) => (
            <blockquote key={d.engine + d.text} className="mt-4 rounded-2xl border-l-4 border-[var(--brand-blue)] bg-white/[0.06] px-5 py-4 text-left text-[16px] leading-relaxed text-white/90">
              <span className="block text-[12px] font-bold uppercase tracking-[0.14em] text-white/50 mb-1">{LABEL[d.engine]}</span>
              {d.text}
            </blockquote>
          ))}
        </div>
      )}

      {r.site.length === 0 && (
        <p className="mx-auto mt-12 max-w-[560px] rounded-2xl border border-white/15 px-5 py-4 text-[16px] text-white/80">
          Add your website and run it again to see what to fix first on your site.
        </p>
      )}

      {r.site.length > 0 && (
        <div className="mt-12">
          <h2 className="text-[26px] sm:text-[30px] font-bold tracking-[-0.02em]">Your Website, As AI Reads It</h2>
          <ul className="mt-5 grid gap-2.5">
            {r.site.map((c) => (
              <li
                key={c.label}
                className={`flex items-start gap-4 rounded-2xl border px-5 py-4 text-left ${c.ok ? "border-white/15 bg-white/[0.04]" : "border-[#e5484d]/50 bg-[#e5484d]/10"}`}
              >
                <span
                  aria-hidden
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-[15px] font-black ${c.ok ? "bg-[var(--brand-lime)] text-black" : "bg-[#e5484d] text-white"}`}
                >
                  {c.ok ? "✓" : "✕"}
                </span>
                <div>
                  <p className="text-[17px] font-semibold">
                    <span className="sr-only">{c.ok ? "Pass: " : "Needs work: "}</span>
                    {c.label}
                  </p>
                  <p className="mt-1 text-[15px] text-white/70">{c.ok ? c.detail : c.fix}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mx-auto mt-8 max-w-[620px] text-[13px] leading-relaxed text-white/50 text-balance">
        We asked {assistants} these questions with web search on and your town set. Answers change from
        one ask to the next, so treat this as a snapshot.
      </p>

      <div className="relative mt-14 overflow-hidden rounded-[28px] bg-[var(--brand-blue)] px-6 py-12 sm:px-12 text-white shadow-[0_40px_100px_-30px_rgba(0,116,255,0.8)]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={sx({ background: "radial-gradient(70% 70% at 50% 110%, rgba(110,255,62,0.4) 0%, rgba(110,255,62,0) 70%)" })}
        />
        <div className="relative">
          <h2 className="text-[32px] sm:text-[44px] font-bold leading-[1.05] tracking-[-0.03em]">Want Us To Sort It Out?</h2>
          <p className="mx-auto mt-5 max-w-[600px] text-[19px] sm:text-[21px] font-semibold leading-snug text-balance">
            {r.instead.length > 0
              ? `Right now ${who} names ${r.instead[0].name} when someone asks for ${(/^[aeiou]/i.test(f.service.trim()) ? "an " : "a ") + f.service.trim()} in ${f.city}. Here's how we work on that every month.`
              : "Here's how we work on your AI visibility every month."}
          </p>
          <p className="mx-auto mt-6 max-w-[640px] text-[15px] leading-relaxed text-white/85">
            Markit Visible, for local service businesses and small professional firms: we build and host a
            new website with a page for every service and main area, set it up so Google and AI assistants
            can read it, run the Google Business Profile (4 posts and fresh photos a month), clean up
            listings (Bing Places, Apple Business Connect, Yelp, Facebook, BBB and niche directories), run a
            review request after every job, refresh one page and add one new page a month, earn one outside
            mention a month, and send a monthly report showing how often ChatGPT, Gemini, Perplexity and
            Claude recommend them. Starts with a free AI visibility audit.
          </p>
          <p className="mx-auto mt-6 max-w-[620px] rounded-2xl bg-black/25 px-5 py-4 text-[16px] font-semibold leading-relaxed">
            Markit Visible: $397 a month plus $497 setup, 3-month minimum then month to month. Lite: $297 a
            month (site, setup for AI, Google profile posts, monthly report). Growth tier priced on a call.
          </p>
          <div className="mt-8">
            {interest === "sent" ? (
              <div className="aa-step" role="status">
                <p className="mx-auto max-w-[520px] rounded-2xl bg-[var(--brand-lime)] px-5 py-4 text-[18px] font-bold text-black">
                  Got it. Pick a time for your call below.
                </p>
              </div>
            ) : interest === "failed" ? (
              <div role="alert">
                <p className="text-[16px] font-semibold text-white">That didn&apos;t go through. Please try again.</p>
                <button type="button" onClick={onHelp} className={BTN + " mt-4 sm:w-auto sm:px-12"}>
                  Try Again <span aria-hidden className="aa-arrow">→</span>
                </button>
              </div>
            ) : (
              <>
                <button type="button" onClick={onHelp} disabled={interest === "sending"} className={BTN + " sm:w-auto sm:px-12"}>
                  Yes, I Want Help With This <span aria-hidden className="aa-arrow">→</span>
                </button>
                <p className="mt-4 text-[14px] text-white/85">
                  This doesn&apos;t sign you up or charge you. Someone from Markit will reach out to set up a time.
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {interest === "sent" && (
        // Wider than the offer card (which clips), so the times sit beside the dates on desktop.
        <div className="relative left-1/2 mt-8 w-[min(964px,calc(100vw-2rem))] -translate-x-1/2">
          <div className="aa-step">
            <div className="aa-ring">
              <BookingWidget firstName={f.firstName} email={f.email} phone={f.phone} />
            </div>
            <p className="mt-4 text-[14px] text-white/85">
              It&apos;s a 30 minute call. If none of these times work, someone from Markit will reach out by email.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
