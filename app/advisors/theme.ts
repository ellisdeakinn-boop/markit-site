// Visual theme for /advisors, scoped under `.adv` so nothing leaks into the rest
// of markiting.agency.
//
// Why it isn't Markit's lime/electric-blue look: per the Haynes "character
// expectations" doctrine (Context/Marketing/Ads/haynes-high-converting-ads.md),
// the page has to look like the world the buyer already trusts. Independent
// advisors live among wealth-management brands: deep navy, muted brass, stone
// paper, a classic serif, square corners, no neon. So this page re-points the
// site's brand tokens to that palette instead of restyling every component.

export const ADV_THEME = `
.adv {
  /* Re-pointed site tokens: every component below reads these. */
  --brand-blue: #13294b;   /* navy: primary surfaces, buttons, accents */
  --brand-sky: #2c4570;
  --brand-lime: #c6a15b;   /* brass: highlights on navy */
  --brand-fog: #e7e3da;
  --background: #ffffff;
  --foreground: #161a20;
  --muted: #6c6f74;
  --border: #e4e0d6;
  --hero-gradient: #0f2240;

  /* Page-only tokens */
  --adv-navy-deep: #0b1a31;
  --adv-stone: #f6f4ee;
  --adv-brass: #c6a15b;
  --adv-brass-ink: #8a6a2f; /* brass dark enough for text on white */
  --adv-ivory: #f3efe6;

  background: var(--background);
  color: var(--foreground);
}

/* One typeface for the whole page: Helvetica (Ellis, 2026-10-04). */
.adv, .adv .font-sans, .adv .font-mono, .adv .eyebrow, .adv input, .adv button {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}
/* Headlines: capitalised, tight, confident. */
.adv .font-serif {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: -0.02em;
}
/* Labels and buttons: capitalised, tracked out. */
.adv .font-mono, .adv .eyebrow { letter-spacing: 0.14em; font-weight: 500; }
.adv .eyebrow { color: var(--muted); text-transform: uppercase; }
.adv .cta-glow { white-space: nowrap; text-transform: uppercase; letter-spacing: 0.08em; font-weight: 700; font-size: 14px; }
.adv .font-variant-figures { font-variant-numeric: tabular-nums; }
/* The application (in the pop-up): built for reading, not for headlines.
   Normal sentence case, normal tracking, soft shadows and a blue glow. */
.adv .adv-form .font-serif {
  text-transform: none;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.adv .adv-form .eyebrow,
.adv .adv-form .font-mono,
.adv .adv-form .cta-glow {
  text-transform: none;
  letter-spacing: 0;
}
.adv .adv-form .eyebrow { font-size: 13px; font-weight: 500; }
.adv .adv-form .cta-glow { font-size: 15px; font-weight: 600; }
.adv .adv-form .adv-opt {
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.06), 0 1px 3px rgba(16, 24, 40, 0.06);
  transition: box-shadow 0.2s ease, border-color 0.2s ease, background-color 0.2s ease, transform 0.15s ease;
}
.adv .adv-form .adv-opt:hover {
  box-shadow: 0 0 0 4px rgba(0, 116, 255, 0.10), 0 6px 16px -6px rgba(0, 116, 255, 0.35);
  transform: translateY(-1px);
}
.adv .adv-form .adv-opt[aria-pressed="true"] {
  box-shadow: 0 0 0 4px rgba(0, 116, 255, 0.16), 0 8px 20px -8px rgba(0, 116, 255, 0.45);
}
.adv .adv-form input:focus {
  box-shadow: 0 0 0 4px rgba(0, 116, 255, 0.14);
}


/* Buttons: square-ish, calm hover. Replaces the site's blue glow. */
.adv .cta-glow { border-radius: 6px; }
.adv .cta-glow:hover {
  background-color: var(--adv-navy-deep) !important;
  color: #ffffff !important;
  border-color: var(--adv-navy-deep) !important;
  box-shadow: 0 14px 30px -14px rgba(11, 26, 49, 0.55) !important;
}
.adv .on-navy .cta-glow:hover {
  background-color: #ffffff !important;
  color: var(--brand-blue) !important;
  border-color: #ffffff !important;
}

.adv ::selection { background: var(--brand-blue); color: #ffffff; }

/* ---------- Motion (all of it is off under prefers-reduced-motion) ---------- */

/* Scroll reveal: starting state only exists once Reveal.tsx adds .adv-anim. */
.adv-anim [data-reveal].rv {
  opacity: 0;
  transform: translateY(28px);
  transition: opacity 900ms cubic-bezier(0.16, 1, 0.3, 1),
    transform 900ms cubic-bezier(0.16, 1, 0.3, 1);
  transition-delay: calc(var(--d, 0) * 90ms);
}
.adv-anim [data-reveal].rv.is-in { opacity: 1; transform: none; }

/* Eyebrow rules draw out from the label. */
.adv .adv-rule { transform-origin: center; }
.adv-anim [data-reveal].rv .adv-rule {
  transform: scaleX(0);
  transition: transform 900ms cubic-bezier(0.16, 1, 0.3, 1) 250ms;
}
.adv-anim [data-reveal].rv.is-in .adv-rule { transform: scaleX(1); }

/* Hero entrance, staggered on load. */
@keyframes advRise {
  from { opacity: 0; transform: translateY(22px); }
  to { opacity: 1; transform: none; }
}
.adv .rise { animation: advRise 1s cubic-bezier(0.16, 1, 0.3, 1) both; animation-delay: calc(var(--d, 0) * 120ms); }

/* Buttons: arrow nudge on hover, a slow brass shine, a soft pulse on the hero CTA. */
.adv .cta-glow { position: relative; overflow: hidden; isolation: isolate; }
.adv .cta-arrow { display: inline-block; transition: transform 300ms cubic-bezier(0.16, 1, 0.3, 1); }
.adv .cta-glow:hover .cta-arrow { transform: translateX(5px); }

@keyframes advShine {
  0%, 62% { transform: translateX(-120%) skewX(-20deg); }
  100% { transform: translateX(260%) skewX(-20deg); }
}
.adv .cta-shine::after {
  content: "";
  position: absolute;
  inset: 0 auto 0 0;
  width: 40%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.55), transparent);
  animation: advShine 4.2s ease-in-out infinite;
  z-index: -1;
  pointer-events: none;
}

/* Same shine as the brass button, on brass headline text: a light band
   sweeps across the letters on the button's 4.2s cycle. */
.adv .text-shine {
  background-image: linear-gradient(100deg, var(--adv-brass) 0%, var(--adv-brass) 36%, #fff7e6 50%, var(--adv-brass) 64%, var(--adv-brass) 100%);
  background-size: 260% 100%;
  background-position: 100% 0;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  color: transparent;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
  animation: advTextShine 4.2s linear infinite;
}
@keyframes advTextShine {
  0%, 50% { background-position: 100% 0; }
  100% { background-position: 0% 0; }
}

@keyframes advPulse {
  0% { box-shadow: 0 0 0 0 rgba(198, 161, 91, 0.55); }
  70% { box-shadow: 0 0 0 16px rgba(198, 161, 91, 0); }
  100% { box-shadow: 0 0 0 0 rgba(198, 161, 91, 0); }
}
.adv .cta-pulse { animation: advPulse 2.4s ease-out infinite; }

/* Option rows in the application lift slightly on hover. */
.adv .lift { transition: transform 250ms cubic-bezier(0.16, 1, 0.3, 1), border-color 200ms; }
.adv .lift:hover { transform: translateY(-2px); }

@media (prefers-reduced-motion: reduce) {
  .adv .rise, .adv .cta-shine::after, .adv .cta-pulse { animation: none !important; }
  .adv .text-shine { animation: none !important; background-position: 100% 0 !important; }
  .adv .cta-arrow, .adv .lift { transition: none !important; }
}

/* Small phones (iPhone SE and similar): keep the CTA on one line. */
@media (max-width: 380px) {
  .adv .cta-glow { font-size: 12.5px !important; letter-spacing: 0.06em !important; padding-left: 1rem !important; padding-right: 1rem !important; }
}

/* Phones: lift the smallest labels to a readable 12px. */
@media (max-width: 640px) {
  .adv .text-\\[11px\\], .adv .text-\\[10px\\], .adv .eyebrow { font-size: 12px !important; }
}
`;
