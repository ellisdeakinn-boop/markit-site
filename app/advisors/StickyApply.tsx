"use client";

import { useEffect, useState } from "react";

// Two persistent CTAs that appear once the hero has scrolled away and hide while
// the application is on screen:
//   - desktop: a slim navy bar across the top
//   - mobile: the bottom bar, same build as the site's StickyBookCTA
export default function StickyApply() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let applyInView = false;
    let scrolled = false;
    const recompute = () => setShow(scrolled && !applyInView);
    const onScroll = () => {
      scrolled = window.scrollY > window.innerHeight * 0.7;
      recompute();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const target = document.getElementById("apply");
    let obs: IntersectionObserver | undefined;
    if (target) {
      obs = new IntersectionObserver(
        ([entry]) => {
          applyInView = entry.isIntersecting;
          recompute();
        },
        { threshold: 0.05 }
      );
      obs.observe(target);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      obs?.disconnect();
    };
  }, []);

  const motion = "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]";

  return (
    <>
      <div
        className={`hidden md:block fixed inset-x-0 top-0 z-40 bg-[var(--adv-navy-deep)]/95 backdrop-blur border-b border-white/10 ${motion} ${
          show ? "translate-y-0" : "-translate-y-full"
        }`}
        style={{ paddingTop: "env(safe-area-inset-top)" }}
        aria-hidden={!show}
      >
        <div className="mx-auto max-w-[1100px] px-6 py-3 flex items-center justify-between gap-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand-v2/wordmark-white.png" alt="" className="h-4 w-auto opacity-90" />
          <span className="text-[12px] uppercase tracking-[0.14em] text-white/60 hidden lg:inline">
            Qualified meetings with new clients, booked onto your calendar
          </span>
          <a
            href="#apply"
            tabIndex={show ? 0 : -1}
            className="cta-glow cta-shine inline-flex items-center gap-2 border bg-[var(--adv-brass)] text-[var(--adv-navy-deep)] border-[var(--adv-brass)] px-5 py-2.5"
            style={{ fontSize: "12px" }}
          >
            Apply to work with Markit <span aria-hidden className="cta-arrow">→</span>
          </a>
        </div>
      </div>

      <a
        href="#apply"
        className={`md:hidden fixed inset-x-0 bottom-0 z-40 bg-[var(--adv-navy-deep)] text-white flex items-center justify-center px-5 py-4 shadow-[0_-8px_24px_-12px_rgba(0,0,0,0.35)] ${motion} ${
          show ? "translate-y-0" : "translate-y-full"
        }`}
        style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom))" }}
        aria-hidden={!show}
        tabIndex={show ? 0 : -1}
      >
        <span className="inline-flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--adv-brass)]">
          Apply to work with Markit
          <span aria-hidden>→</span>
        </span>
      </a>
    </>
  );
}
