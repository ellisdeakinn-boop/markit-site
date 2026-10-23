"use client";

import { useEffect, useRef, useState } from "react";

// The ten-year number from the VSL (Part 8), as a calculator the advisor runs
// with their own figures. Flat balance, no growth: arithmetic, not a projection.

const money = (n: number) => "$" + Math.round(Math.max(0, n)).toLocaleString("en-US");

export default function TenYearCalc() {
  const [assets, setAssets] = useState("1000000");
  const [fee, setFee] = useState("1.00");
  const [years, setYears] = useState("10");

  const a = parseFloat(assets) || 0;
  const f = parseFloat(fee) || 0;
  const y = parseInt(years, 10) || 0;
  const annual = (a * f) / 100;
  const total = annual * y;

  // Count the headline figure up or down to its new value instead of jumping.
  const [shown, setShown] = useState(total);
  const fromRef = useRef(total);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = fromRef.current;
    if (reduce || from === total) {
      fromRef.current = total;
      setShown(total);
      return;
    }
    const start = performance.now();
    const dur = 700;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      const v = from + (total - from) * eased;
      fromRef.current = v;
      setShown(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [total]);

  const fields: Array<[string, string, string, (v: string) => void, string]> = [
    ["calc-assets", "What the client invests ($)", assets, setAssets, "50000"],
    ["calc-fee", "Your advisory fee (%)", fee, setFee, "0.05"],
    ["calc-years", "Years they stay", years, setYears, "1"],
  ];

  return (
    <div className="rounded-[6px] overflow-hidden border border-[var(--border)] text-center">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[var(--border)]">
        {fields.map(([id, label, value, set, step]) => (
          <div key={id} className="bg-background p-5 sm:p-6 flex flex-col items-center gap-1 sm:gap-2">
            <label htmlFor={id} className="eyebrow">
              {label}
            </label>
            <input
              id={id}
              type="number"
              inputMode="decimal"
              min="0"
              step={step}
              value={value}
              onChange={(e) => set(e.target.value)}
              className="w-full max-w-[220px] text-center border-0 border-b border-[var(--border)] bg-transparent py-2 font-mono text-2xl tracking-[-0.01em] focus:outline-none focus:border-[var(--brand-blue)] [font-variant-numeric:tabular-nums]"
            />
          </div>
        ))}
      </div>

      <div className="bg-[var(--brand-blue)] text-white px-6 py-10 sm:py-12 flex flex-col items-center" aria-live="polite">
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-white/70">
          Fees from one client
        </p>
        <p className="font-serif text-5xl md:text-7xl mt-3 [font-variant-numeric:tabular-nums] break-all">
          {money(shown)}
        </p>
        <p className="mt-4 font-mono text-sm text-white/85 [font-variant-numeric:tabular-nums]">
          {money(annual)} a year &times; {y} years
        </p>
        <p className="mt-4 text-sm text-white/70 max-w-sm">
          Your fee schedule and retention will differ. This is arithmetic, not a projection.
        </p>
      </div>
    </div>
  );
}
