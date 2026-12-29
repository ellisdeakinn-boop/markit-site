"use client";

import { useEffect, useRef, useState } from "react";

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
  "w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3.5 text-[16px] text-white placeholder:text-white/40 outline-none focus:border-[var(--brand-sky)] focus:bg-white/[0.09]";
const BTN =
  "inline-flex w-full items-center justify-center gap-3 rounded-full bg-[var(--brand-blue)] px-8 py-4 text-[16px] font-semibold text-white transition hover:bg-white hover:text-black disabled:opacity-50";

const LOADING_LINES = [
  "Asking AI now",
  "Reading who they recommend",
  "Checking your website the way AI reads it",
  "Pulling it all together",
];

export default function AuditApp() {
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ business: "", website: "", service: "", city: "", state: "", firstName: "", email: "", phone: "" });
  const [phase, setPhase] = useState<"form" | "loading" | "done">("form");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [tick, setTick] = useState(0);
  const [interest, setInterest] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase !== "loading") return;
    const t = setInterval(() => setTick((n) => n + 1), 9000);
    return () => clearInterval(t);
  }, [phase]);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  const canNext =
    step === 0 ? f.business.trim().length > 1 : step === 1 ? !!(f.service.trim() && f.city.trim() && f.state.trim()) : /^\S+@\S+\.\S+$/.test(f.email) && !!f.firstName.trim();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canNext) return;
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

  if (phase === "loading") {
    return (
      <div className="mx-auto max-w-[520px] rounded-3xl border border-white/10 bg-white/[0.04] px-6 py-12" role="status" aria-live="polite">
        <div className="mx-auto h-12 w-12 rounded-full border-2 border-white/15 border-t-[var(--brand-lime)] animate-spin" aria-hidden />
        <p className="mt-6 text-[18px] font-semibold">{LOADING_LINES[Math.min(tick, LOADING_LINES.length - 1)]}</p>
        <p className="mt-2 text-[14px] text-white/60">This takes about a minute, so keep this page open.</p>
      </div>
    );
  }

  if (phase === "done" && result) return <ResultView r={result} f={f} top={top} interest={interest} onHelp={wantHelp} />;

  return (
    <form onSubmit={submit} className="mx-auto max-w-[520px] rounded-3xl border border-white/10 bg-white/[0.04] p-4 sm:p-7 text-left backdrop-blur">
      <div className="flex items-center justify-center gap-2" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className={`h-1.5 w-10 rounded-full ${i <= step ? "bg-[var(--brand-lime)]" : "bg-white/15"}`} />
        ))}
      </div>
      <p className="mt-2 text-center font-mono text-[12px] text-white/50">Step {step + 1} of 3</p>

      {step === 0 && (
        <fieldset className="mt-3 sm:mt-4 grid gap-3">
          <legend className="mb-2 sm:mb-3 w-full text-center text-[18px] sm:text-[20px] font-semibold">What&apos;s your business called?</legend>
          <label className="sr-only" htmlFor="business">Business name</label>
          <input id="business" className={FIELD} placeholder="Business name" value={f.business} onChange={set("business")} autoComplete="organization" autoFocus />
          <label className="sr-only" htmlFor="website">Website (optional)</label>
          <input id="website" className={FIELD} placeholder="Website (optional)" value={f.website} onChange={set("website")} inputMode="url" autoComplete="url" />
        </fieldset>
      )}
      {step === 1 && (
        <fieldset className="mt-3 sm:mt-4 grid gap-3">
          <legend className="mb-2 sm:mb-3 w-full text-center text-[18px] sm:text-[20px] font-semibold">What do you do, and where?</legend>
          <label className="sr-only" htmlFor="service">What you do</label>
          <input id="service" className={FIELD} placeholder="What you do (like roofer, family dentist, med spa)" value={f.service} onChange={set("service")} autoFocus />
          <div className="grid grid-cols-[1fr_96px] gap-3">
            <label className="sr-only" htmlFor="city">Town or city</label>
            <input id="city" className={FIELD} placeholder="Town or city" value={f.city} onChange={set("city")} autoComplete="address-level2" />
            <label className="sr-only" htmlFor="state">State</label>
            <input id="state" className={FIELD} placeholder="State" value={f.state} onChange={set("state")} autoComplete="address-level1" maxLength={20} />
          </div>
        </fieldset>
      )}
      {step === 2 && (
        <fieldset className="mt-3 sm:mt-4 grid gap-3">
          <legend className="mb-2 sm:mb-3 w-full text-center text-[18px] sm:text-[20px] font-semibold">Where can we reach you?</legend>
          <label className="sr-only" htmlFor="firstName">First name</label>
          <input id="firstName" className={FIELD} placeholder="First name" value={f.firstName} onChange={set("firstName")} autoComplete="given-name" autoFocus />
          <label className="sr-only" htmlFor="email">Email</label>
          <input id="email" type="email" className={FIELD} placeholder="Email" value={f.email} onChange={set("email")} autoComplete="email" />
          <label className="sr-only" htmlFor="phone">Mobile (optional)</label>
          <input id="phone" type="tel" className={FIELD} placeholder="Mobile (optional)" value={f.phone} onChange={set("phone")} autoComplete="tel" aria-describedby="sms-consent" />
          <p id="sms-consent" className="text-center text-[12px] leading-relaxed text-white/50">
            By adding your number you agree Markit can text you about your audit and our services. Message
            frequency varies. Message and data rates may apply. Reply HELP for help or STOP to opt out. Agreeing isn&apos;t a condition of buying anything.{" "}
            <a href="/legal/privacy" className="underline hover:text-white">Privacy Policy</a> and{" "}
            <a href="/legal/terms" className="underline hover:text-white">Terms</a>.
          </p>
        </fieldset>
      )}

      {error && <p className="mt-4 text-center text-[14px] text-[#ff8a8a]" role="alert">{error}</p>}

      <div className="mt-5 flex flex-col items-center gap-3">
        <button type="submit" className={BTN} disabled={!canNext}>
          {step < 2 ? "Next" : "Run My Free AI Audit"} <span aria-hidden>→</span>
        </button>
        {step > 0 && (
          <button type="button" onClick={() => setStep(step - 1)} className="text-[13px] text-white/55 underline underline-offset-4 py-2">
            Back
          </button>
        )}
        <p className="text-center text-[13px] text-white/55">
          {step < 2 ? "Takes about a minute. No card and no call needed." : "Your audit shows up right here on the page."}
        </p>
      </div>
    </form>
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
  f: { business: string; city: string; service: string; phone: string };
  top: React.RefObject<HTMLDivElement | null>;
  interest: "idle" | "sending" | "sent" | "failed";
  onHelp: () => void;
}) {
  const names = r.engines.map((e) => LABEL[e]);
  const assistants = names.length > 1 ? names.slice(0, -1).join(", ") + " and " + names.slice(-1)[0] : names[0];
  // Name the assistant when only one answered, so the result never overclaims.
  const who = names.length === 1 ? names[0] : "AI";
  const firstFix = r.site.find((c) => !c.ok);
  return (
    <div ref={top} className="mx-auto max-w-[760px] scroll-mt-6 text-center">
      <div className="rounded-3xl border border-white/10 bg-white/[0.05] px-6 py-10">
        <p className="font-mono text-[12px] uppercase tracking-[0.16em] text-white/55">{f.business}</p>
        <p className="mt-4 text-[30px] sm:text-[42px] font-semibold leading-tight tracking-[-0.02em] text-balance">
          {r.hits > 0 ? (
            <>{who} named you in <span className="text-[var(--brand-lime)]">{r.hits} of {r.total}</span> answers.</>
          ) : (
            <>{who} didn&apos;t name you in any of the <span className="text-[var(--brand-lime)]">{r.total}</span> answers.</>
          )}
        </p>
        {r.siteScore !== null && (
          <p className="mt-3 text-[15px] text-white/65">Your website scored {r.siteScore} out of 100 for how well AI can read it.</p>
        )}
        {firstFix && (
          <p className="mx-auto mt-5 max-w-[560px] rounded-2xl bg-white/[0.06] px-5 py-4 text-[15px] leading-relaxed">
            <span className="block font-semibold text-[var(--brand-lime)]">Fix This First</span>
            {firstFix.label}: {firstFix.fix}
          </p>
        )}
      </div>

      {r.instead.length > 0 && (
        <div className="mt-8">
          <h2 className="text-[22px] font-semibold">Who It Recommended Instead</h2>
          <ul className="mt-4 grid gap-2">
            {r.instead.map((b) => (
              <li key={b.name} className="rounded-2xl border border-white/10 px-5 py-3 text-[16px]">
                {b.name} <span className="text-white/50">· named in {b.count} answer{b.count === 1 ? "" : "s"}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-10">
        <h2 className="text-[22px] font-semibold">Questions We Asked</h2>
        <p className="mt-2 text-[14px] text-white/55">The first 2 questions count toward your score. The last one checks what AI says about you.</p>
        <div className="mt-4 grid gap-2">
          {r.questions.map((q) => (
            <div key={q.question} className="rounded-2xl border border-white/10 px-5 py-4">
              <p className="text-[16px]">&ldquo;{q.question}&rdquo;</p>
              <div className="mt-2 flex flex-wrap justify-center gap-2">
                {r.engines.map((e) => {
                  const v = q.byEngine[e];
                  if (!v) return null;
                  // The brand question has their name in it, so "named you" means nothing there.
                  if (q.kind === "brand") {
                    const said = r.described.some((d) => d.engine === e);
                    return (
                      <span key={e} className="rounded-full bg-white/10 px-3 py-1 text-[13px] text-white/75">
                        {LABEL[e]}: {said ? "described you" : "had nothing on you"}
                      </span>
                    );
                  }
                  return (
                    <span
                      key={e}
                      className={`rounded-full px-3 py-1 text-[13px] ${v.named ? "bg-[var(--brand-lime)] text-black" : "bg-white/10 text-white/75"}`}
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
        <div className="mt-10">
          <h2 className="text-[22px] font-semibold">What AI Says About You</h2>
          {r.described.map((d) => (
            <blockquote key={d.engine + d.text} className="mt-3 rounded-2xl bg-white/[0.06] px-5 py-4 text-[16px] text-white/85">
              <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-white/50 mb-1">{LABEL[d.engine]}</span>
              {d.text}
            </blockquote>
          ))}
        </div>
      )}

      {r.site.length === 0 && (
        <p className="mx-auto mt-10 max-w-[560px] text-[15px] text-white/65">
          Add your website and run it again to see what to fix first on your site.
        </p>
      )}

      {r.site.length > 0 && (
        <div className="mt-10">
          <h2 className="text-[22px] font-semibold">Your Website, As AI Reads It</h2>
          <ul className="mt-4 grid gap-2">
            {r.site.map((c) => (
              <li key={c.label} className="flex flex-col items-center gap-1 rounded-2xl border border-white/10 px-5 py-4 text-center">
                <span aria-hidden className={`text-[18px] ${c.ok ? "text-[var(--brand-lime)]" : "text-[#ff8a8a]"}`}>{c.ok ? "✓" : "✕"}</span>
                <div>
                  <p className="text-[16px] font-semibold">
                    <span className="sr-only">{c.ok ? "Pass: " : "Needs work: "}</span>
                    {c.label}
                  </p>
                  <p className="mt-1 text-[14px] text-white/60">{c.ok ? c.detail : c.fix}</p>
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

      <div className="mt-12 rounded-3xl bg-white px-6 py-10 text-black">
        <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.02em]">Want Us To Sort It Out?</h2>
        <p className="mx-auto mt-4 max-w-[600px] text-[17px] font-semibold leading-snug text-balance">
          {r.instead.length > 0
            ? `Right now ${who} names ${r.instead[0].name} when someone asks for ${(/^[aeiou]/i.test(f.service.trim()) ? "an " : "a ") + f.service.trim()} in ${f.city}. Here's how we work on that every month.`
            : "Here's how we work on your AI visibility every month."}
        </p>
        <p className="mx-auto mt-5 max-w-[640px] text-[15px] leading-relaxed text-black/75">
          Markit Visible, for local service businesses and small professional firms: we build and host a
          new website with a page for every service and main area, set it up so Google and AI assistants
          can read it, run the Google Business Profile (4 posts and fresh photos a month), clean up
          listings (Bing Places, Apple Business Connect, Yelp, Facebook, BBB and niche directories), run a
          review request after every job, refresh one page and add one new page a month, earn one outside
          mention a month, and send a monthly report showing how often ChatGPT, Gemini, Perplexity and
          Claude recommend them. Starts with a free AI visibility audit.
        </p>
        <p className="mx-auto mt-4 max-w-[640px] text-[16px] font-semibold">
          Markit Visible: $397 a month plus $497 setup, 3-month minimum then month to month. Lite: $297 a
          month (site, setup for AI, Google profile posts, monthly report). Growth tier priced on a call.
        </p>
        <div className="mt-7">
          {interest === "sent" ? (
            <p className="text-[17px] font-semibold text-[var(--brand-blue)]" role="status">
              Got it. Someone from Markit will reach out by {f.phone ? "text or email" : "email"} to set up a time.
            </p>
          ) : interest === "failed" ? (
            <div role="alert">
              <p className="text-[15px] text-[#c0392b]">That didn&apos;t go through. Please try again.</p>
              <button type="button" onClick={onHelp} className={BTN + " mt-4 sm:w-auto"}>
                Try Again <span aria-hidden>→</span>
              </button>
            </div>
          ) : (
            <>
              <button type="button" onClick={onHelp} disabled={interest === "sending"} className={BTN + " sm:w-auto"}>
                Yes, I Want Help With This <span aria-hidden>→</span>
              </button>
              <p className="mt-3 text-[14px] text-black/60">
                This doesn&apos;t sign you up or charge you. Someone from Markit will reach out to set up a time.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
