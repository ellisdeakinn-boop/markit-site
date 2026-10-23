"use client";

import { useEffect } from "react";

// Scroll-reveal for /advisors. Anything marked data-reveal fades up when it
// scrolls into view; set style={{ "--d": n }} on siblings to stagger them.
//
// Built to fail open:
//   - Content is visible by default. The hidden starting state only applies once
//     this script adds `adv-anim`, so no JS means no animation, not a blank page.
//   - Reduced-motion visitors, crawlers and headless browsers (including Meta's
//     ad-review fetch, which renders the page without scrolling) never get it.
//   - Anything already on screen at load is shown immediately.
//   - Reveal uses a plain rAF-throttled scroll check rather than
//     IntersectionObserver, which proved unreliable in headless rendering.
const BOT = /bot|crawl|spider|facebookexternalhit|facebookcatalog|meta-externalagent|headless|lighthouse/i;

export default function Reveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (BOT.test(navigator.userAgent)) return;
    const root = document.querySelector<HTMLElement>(".adv");
    if (!root) return;

    const vh = () => window.innerHeight || document.documentElement.clientHeight;
    let pending = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]")).filter(
      (el) => el.getBoundingClientRect().top > vh() * 0.92
    );
    if (pending.length === 0) return;
    // Only below-the-fold items start hidden; everything else is already visible.
    pending.forEach((el) => el.classList.add("rv"));
    root.classList.add("adv-anim");

    let raf = 0;
    const check = () => {
      raf = 0;
      const limit = vh() * 0.9;
      pending = pending.filter((el) => {
        if (el.getBoundingClientRect().top < limit) {
          el.classList.add("is-in");
          return false;
        }
        return true;
      });
      if (pending.length === 0) detach();
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    const detach = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    check();
    return () => {
      detach();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
