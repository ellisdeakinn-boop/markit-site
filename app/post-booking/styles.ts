// Styles for the post-booking playbook at /post-booking.
//
// Every selector is scoped under `.pbs` so nothing here can leak into the rest
// of markiting.agency, and nothing in globals.css can reach in and reshape the
// document. Deliberately single-theme (light), same call as /done4u: this sits
// on a light marketing site and is meant to read like a printed playbook.
//
// Unlike /done4u there is no client brand to co-brand with, so the display face
// is Markit's own Geist throughout rather than a borrowed headline font.
// Structure mirrors the d4u document so the two read as one family.

export const PBS_STYLES = `
.pbs {
  /* Markit brand, from app/globals.css */
  --pbs-blue: #0074ff;
  --pbs-sky:  #40bbff;
  --pbs-lime: #6eff3e;

  --pbs-paper:  #ffffff;
  --pbs-card:   #f7f9fa;
  --pbs-text:   #0a0a0a;
  --pbs-soft:   #545c61;
  --pbs-faint:  #868f95;
  --pbs-rule:   #e5e8ea;
  --pbs-rule-2: #eff2f3;
  --pbs-quote:  #f2f5f6;
  --pbs-accent: var(--pbs-blue);
  --pbs-acc-bg: #e8f2ff;
  --pbs-alert:  #b3320f;
  --pbs-alt-bg: #fdeee9;

  --pbs-display: var(--font-sans), ui-sans-serif, system-ui, sans-serif;
  --pbs-sans: var(--font-sans), ui-sans-serif, system-ui, sans-serif;
  --pbs-mono: var(--font-mono), ui-monospace, monospace;
  --pbs-measure: 37rem;

  background: var(--pbs-paper);
  color: var(--pbs-text);
  font-family: var(--pbs-sans);
  font-size: 16px;
  line-height: 1.62;
  -webkit-font-smoothing: antialiased;
}

.pbs *, .pbs *::before, .pbs *::after { box-sizing: border-box; }

.pbs .wrap { max-width: var(--pbs-measure); margin: 0 auto; padding: 0 1.25rem; }

/* ---------- masthead: the ONLY gradient on the page ---------- */

.pbs .masthead {
  background: linear-gradient(120deg, var(--pbs-lime) 0%, var(--pbs-sky) 50%, var(--pbs-blue) 100%);
  color: #000;
  padding: 3.5rem 0 3rem;
  margin-bottom: 3rem;
}

.pbs .logo { height: 26px; width: auto; display: block; margin-bottom: 2.25rem; }

.pbs .pbs-kicker {
  font-family: var(--pbs-display);
  font-size: 0.95rem;
  font-weight: 500;
  margin: 0 0 1rem;
  opacity: 0.75;
}

.pbs h1 {
  font-size: clamp(1.95rem, 6.5vw, 2.75rem);
  line-height: 1.03;
  letter-spacing: -0.035em;
  font-weight: 800;
  text-wrap: balance;
  margin: 0 0 1.1rem;
  font-family: var(--pbs-display);
  color: inherit;
}

.pbs .masthead .lede { font-size: 1.05rem; margin: 0; max-width: 30rem; opacity: 0.85; }

.pbs .partmeta {
  font-family: var(--pbs-mono);
  font-size: 0.7rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-top: 2.25rem;
  padding-top: 1.25rem;
  border-top: 1px solid rgba(0,0,0,0.22);
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.75rem;
}

/* ---------- part dividers ---------- */

.pbs .part {
  margin: 4.5rem 0 2.5rem;
  padding-bottom: 0.9rem;
  border-bottom: 3px solid var(--pbs-accent);
}
.pbs .part:first-of-type { margin-top: 0; }

.pbs .part-label {
  font-family: var(--pbs-mono);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--pbs-accent);
  margin: 0 0 0.5rem;
}

.pbs .part h2 {
  font-size: clamp(1.5rem, 5vw, 1.9rem);
  letter-spacing: -0.028em;
  font-weight: 800;
  margin: 0;
  text-wrap: balance;
  font-family: var(--pbs-display);
  color: inherit;
}

/* ---------- sections ---------- */

.pbs section { padding-top: 2.75rem; }

.pbs .sec-head {
  display: flex;
  align-items: baseline;
  gap: 0.8rem;
  border-bottom: 1px solid var(--pbs-rule);
  padding-bottom: 0.55rem;
  margin-bottom: 1.5rem;
}

.pbs .sec-num {
  font-family: var(--pbs-mono);
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--pbs-accent);
  letter-spacing: 0.06em;
  flex: none;
}

.pbs h3 {
  font-size: 1.22rem;
  letter-spacing: -0.02em;
  font-weight: 700;
  margin: 0;
  text-wrap: balance;
  font-family: var(--pbs-display);
  color: inherit;
}

.pbs .sec-intro { color: var(--pbs-soft); margin: 0 0 1.75rem; }

.pbs .subhead {
  font-family: var(--pbs-display);
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  color: var(--pbs-text);
  margin: 2rem 0 0.85rem;
}

.pbs .minihead {
  font-family: var(--pbs-display);
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--pbs-text);
  margin: 1.4rem 0 0.6rem;
}

.pbs p { margin: 0 0 1rem; }
.pbs p:last-child { margin-bottom: 0; }

.pbs ul, .pbs ol { margin: 0 0 1rem; padding-left: 1.2rem; }
.pbs ul { list-style: disc; }
.pbs ol { list-style: decimal; }
.pbs li { margin-bottom: 0.45rem; }
.pbs li:last-child { margin-bottom: 0; }

/* ---------- notes ---------- */

.pbs .note {
  border-left: 3px solid var(--pbs-accent);
  background: var(--pbs-acc-bg);
  padding: 0.95rem 1.1rem;
  margin: 0 0 1.5rem;
  font-size: 0.94rem;
  color: var(--pbs-soft);
  border-radius: 0 3px 3px 0;
}
.pbs .note.alert { border-left-color: var(--pbs-alert); background: var(--pbs-alt-bg); }
.pbs .note strong { color: var(--pbs-text); }
.pbs .note p:last-child { margin-bottom: 0; }

.pbs .note-label {
  display: block;
  font-family: var(--pbs-mono);
  font-size: 0.66rem;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  font-weight: 600;
  color: var(--pbs-accent);
  margin-bottom: 0.5rem;
}
.pbs .note.alert .note-label { color: var(--pbs-alert); }

/* ---------- tables ---------- */

.pbs .table-scroll { overflow-x: auto; margin-bottom: 1.5rem; }
.pbs table { width: 100%; border-collapse: collapse; font-size: 0.91rem; line-height: 1.5; min-width: 30rem; }

.pbs th {
  font-family: var(--pbs-mono);
  font-size: 0.67rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--pbs-faint);
  text-align: left;
  font-weight: 600;
  padding: 0 0.75rem 0.5rem 0;
  border-bottom: 1px solid var(--pbs-text);
  vertical-align: bottom;
}

.pbs td {
  padding: 0.68rem 0.75rem 0.68rem 0;
  border-bottom: 1px solid var(--pbs-rule-2);
  vertical-align: top;
}
.pbs td:last-child, .pbs th:last-child { padding-right: 0; }
.pbs .num { font-variant-numeric: tabular-nums; }
.pbs table.idx td:first-child, .pbs table.idx th:first-child { width: 2.4rem; color: var(--pbs-faint); }

/* ---------- panels: video parts, emails, week blocks ---------- */

.pbs .panel {
  background: var(--pbs-card);
  border: 1px solid var(--pbs-rule);
  border-radius: 4px;
  padding: 1.3rem 1.35rem;
  margin-bottom: 1.5rem;
}

.pbs .panel-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.5rem 0.8rem;
  padding-bottom: 0.85rem;
  margin-bottom: 1rem;
  border-bottom: 1px solid var(--pbs-rule);
}

.pbs .tag {
  font-family: var(--pbs-mono);
  font-size: 0.65rem;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  font-weight: 600;
  color: var(--pbs-accent);
  background: var(--pbs-acc-bg);
  padding: 0.28rem 0.5rem;
  border-radius: 2px;
  flex: none;
}

.pbs .panel-head h4 {
  font-family: var(--pbs-display);
  font-size: 1.02rem;
  font-weight: 700;
  letter-spacing: -0.015em;
  margin: 0;
  flex: 1 1 11rem;
}

.pbs .when {
  font-family: var(--pbs-mono);
  font-size: 0.72rem;
  color: var(--pbs-faint);
  flex: none;
}

/* ---------- email header fields ---------- */

.pbs .fields {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.3rem 0.85rem;
  font-family: var(--pbs-mono);
  font-size: 0.78rem;
  line-height: 1.5;
  margin: 0 0 1rem;
}
.pbs .fields dt {
  color: var(--pbs-faint);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.65rem;
  padding-top: 0.15rem;
}
.pbs .fields dd { margin: 0; color: var(--pbs-text); }

/* ---------- script / copy blocks ---------- */

.pbs .script {
  background: var(--pbs-quote);
  border-left: 2px solid var(--pbs-rule);
  padding: 1rem 1.1rem;
  margin: 0 0 1rem;
  font-size: 0.95rem;
  font-style: italic;
}
.pbs .script p { margin: 0 0 0.7rem; }
.pbs .script p:last-child { margin-bottom: 0; }
.pbs .script strong { font-style: normal; }

/* ---------- page layout diagram ---------- */

.pbs .diagram {
  font-family: var(--pbs-mono);
  font-size: 0.75rem;
  line-height: 1.55;
  background: var(--pbs-card);
  border: 1px solid var(--pbs-rule);
  border-radius: 4px;
  padding: 1.1rem 1.2rem;
  margin: 0 0 1.5rem;
  overflow-x: auto;
  white-space: pre;
}
.pbs .diagram b { color: var(--pbs-accent); font-weight: 600; }

/* ---------- checklists ---------- */

.pbs ul.check { list-style: none; padding: 0; margin: 0 0 1.75rem; }
.pbs ul.check li {
  display: flex;
  gap: 0.7rem;
  align-items: flex-start;
  padding: 0.55rem 0;
  margin: 0;
  border-bottom: 1px solid var(--pbs-rule-2);
  font-size: 0.94rem;
  line-height: 1.45;
}
.pbs ul.check li::before {
  content: "";
  flex: none;
  width: 1.05rem;
  height: 1.05rem;
  margin-top: 0.2rem;
  border: 1px solid var(--pbs-faint);
  border-radius: 2px;
  background: var(--pbs-paper);
}

/* ---------- closing ---------- */

.pbs .closing {
  margin: 4rem 0;
  padding-top: 1.6rem;
  border-top: 3px solid var(--pbs-accent);
  color: var(--pbs-soft);
}
.pbs .closing strong { color: var(--pbs-text); }
.pbs .closing .big {
  font-family: var(--pbs-display);
  font-size: clamp(1.15rem, 3.4vw, 1.45rem);
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.28;
  color: var(--pbs-text);
  text-wrap: balance;
  margin-bottom: 1rem;
}

.pbs a { color: var(--pbs-accent); }
.pbs :focus-visible { outline: 2px solid var(--pbs-accent); outline-offset: 2px; }

@media (min-width: 62rem) {
  .pbs .sec-head { position: relative; }
  .pbs .sec-num {
    position: absolute; left: -4.5rem; top: 0.1rem;
    text-align: right; width: 3.5rem;
  }
}

@media print {
  .pbs .masthead { background: #fff !important; color: #000 !important; }
  .pbs .part { break-inside: avoid; }
  .pbs .panel { break-inside: avoid; }
}
`;
