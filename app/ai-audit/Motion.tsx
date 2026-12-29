"use client";

import { useEffect, useRef, useState } from "react";

// Style objects go through sx() so no double braces end up in the source.
const sx = (o: React.CSSProperties) => o;

function useInView<T extends HTMLElement>(once = true, margin = "0px 0px -12% 0px") {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          if (once) io.disconnect();
        } else if (!once) setOn(false);
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [once, margin]);
  return [ref, on] as const;
}

/** Fades and lifts its children in as they scroll into view. */
export function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const [ref, on] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={`aa-reveal ${on ? "aa-on" : ""} ${className}`} style={sx({ transitionDelay: `${delay}ms` })}>
      {children}
    </div>
  );
}

/** Sends the visitor back to the form and puts the cursor in the first field. */
export function goToAudit(e?: React.MouseEvent) {
  e?.preventDefault();
  const el = document.getElementById("audit");
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  window.setTimeout(() => el.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true }), 600);
}

export function AuditButton({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <a href="#audit" onClick={goToAudit} className={className}>
      {children}
    </a>
  );
}

/** Bottom bar with the main button, shown once the form has scrolled away. */
export function StickyCta() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const form = document.getElementById("audit");
    const end = document.getElementById("final-cta");
    if (!form) return;
    let formVisible = true;
    let endVisible = false;
    const update = () => setShow(!formVisible && !endVisible && !document.body.dataset.aaDone);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === form) formVisible = e.isIntersecting;
        if (e.target === end) endVisible = e.isIntersecting;
      }
      update();
    });
    io.observe(form);
    if (end) io.observe(end);
    return () => io.disconnect();
  }, []);
  return (
    <div
      className={`aa-sticky fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-black/85 backdrop-blur-xl ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"}`}
      aria-hidden={!show}
    >
      <div className="mx-auto flex max-w-[980px] items-center justify-center gap-6 px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))]">
        <p className="hidden sm:block text-[14px] text-white/75">Takes about a minute. No card and no call needed.</p>
        <a
          href="#audit"
          onClick={goToAudit}
          tabIndex={show ? 0 : -1}
          className="aa-cta inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-full px-8 py-3.5 text-[17px] font-bold"
        >
          Run My Free AI Audit <span aria-hidden className="aa-arrow">→</span>
        </a>
      </div>
    </div>
  );
}

/** A mock AI answer: the question types out, names come back, and the visitor's slot is empty. */
export function ChatDemo({ engine }: { engine: string }) {
  // Replays each time it scrolls back into view.
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let inside = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !inside) setRun((n) => n + 1);
        inside = e.isIntersecting;
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} aria-hidden className="mx-auto w-full max-w-[440px] rounded-3xl border border-white/10 bg-[#0b0d12] p-5 text-left shadow-[0_40px_80px_-40px_rgba(0,116,255,0.6)]">
      <div className="flex items-center gap-2 pb-4 border-b border-white/10">
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        <span className="ml-auto font-mono text-[11px] uppercase tracking-[0.14em] text-white/40">{engine}</span>
      </div>
      {run > 0 && (
        <div key={run}>
          <div className="mt-4 ml-auto w-fit max-w-[92%] rounded-2xl rounded-br-md bg-[var(--brand-blue)] px-4 py-2.5 text-[14px] text-white">
            <p className="aa-type">Who should I hire for a new roof in Acworth, GA?</p>
          </div>
          <div className="aa-pop mt-4 text-white/50" style={sx({ animationDelay: "2.9s" })}>
            <span className="aa-dots"><span /><span /><span /></span>
          </div>
          <ul className="mt-2 grid gap-2">
            {[0, 1, 2].map((i) => (
              <li key={i} className="aa-pop flex items-center gap-3 rounded-xl bg-white/[0.05] px-3 py-2.5" style={sx({ animationDelay: `${3.4 + i * 0.45}s` })}>
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--brand-lime)] text-[12px] font-bold text-black">{i + 1}</span>
                <span className="h-2.5 rounded-full bg-white/25" style={sx({ width: `${62 - i * 12}%` })} />
              </li>
            ))}
            <li className="aa-pop aa-blink flex items-center gap-3 rounded-xl border-2 border-dashed px-3 py-2.5" style={sx({ animationDelay: "4.9s" })}>
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#ff5a5a] text-[12px] font-bold text-white">?</span>
              <span className="text-[14px] font-semibold text-[#ff8a8a]">Your business?</span>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
