"use client";

import { useEffect, useRef, useState } from "react";
import AdvisorApplication from "./AdvisorApplication";
import { captureAttribution } from "./attribution";

// The application + Calendly calendar in a pop-up. Every "Apply" button on
// /advisors is a plain <a href="#apply"> (so it still works without JS); this
// component catches those clicks and opens the pop-up instead of scrolling.
//
// The form mounts on first open and stays mounted while hidden, so closing
// the pop-up by accident never loses someone's answers or calendar choice.

export default function ApplyModal() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  // Remember the ad this visit came from (sent with the application).
  useEffect(() => captureAttribution(), []);

  // Catch every Apply link on the page.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a[href="#apply"]');
      if (!a) return;
      e.preventDefault();
      lastFocus.current = a as HTMLElement;
      setMounted(true);
      setOpen(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Escape to close, lock page scroll, move focus into the pop-up and back.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus({ preventScroll: true });
    const back = lastFocus.current;
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      back?.focus({ preventScroll: true });
    };
  }, [open]);

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-[70] flex items-start sm:items-center justify-center bg-[var(--adv-navy-deep)]/80 backdrop-blur-sm p-0 sm:p-6 ${
        open ? "" : "hidden"
      }`}
      onClick={() => setOpen(false)}
      aria-hidden={!open}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Apply to work with Markit"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full sm:max-w-[860px] h-full sm:h-auto sm:max-h-[calc(100vh-48px)] overflow-y-auto bg-[var(--brand-blue)] text-white sm:rounded-[12px] outline-none shadow-[0_40px_120px_-30px_rgba(0,0,0,0.7)]"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 sm:px-8 py-4 bg-[var(--brand-blue)] border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/advisors/ellis-headshot.jpg"
              alt=""
              className="w-9 h-9 rounded-full object-cover object-[50%_22%] border border-[var(--adv-brass)] shrink-0"
            />
            <div className="min-w-0 text-left">
              <p className="text-[16px] sm:text-[17px] font-semibold leading-tight truncate">
                See the ads we&apos;d write for your firm
              </p>
              <p className="text-[12px] text-white/65 truncate">
                Eight quick questions, then pick a time with Ellis
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="shrink-0 rounded-full border border-white/25 px-3 py-1.5 text-[13px] text-white/85 hover:bg-white/10"
          >
            Close
          </button>
        </div>
        <div className="p-3 sm:p-6 text-left">
          <AdvisorApplication />
        </div>
      </div>
    </div>
  );
}
