"use client";

import { useState } from "react";
import { SECTIONS, type Field } from "./questions";

type Values = Record<string, string | string[]>;

const ENDPOINT = "/api/precall-off-market";

// Where the prospect lands after submitting: the Markit booking confirmation page.
const REDIRECT_URL = "/booking-confirmed";

function initialValues(fields: Field[]): Values {
  const v: Values = {};
  for (const f of fields) v[f.key] = f.type === "checkbox" ? [] : "";
  return v;
}

export default function OffMarketForm() {
  const fields = SECTIONS.flatMap((s) => s.fields);
  const [values, setValues] = useState<Values>(() => initialValues(fields));
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [missing, setMissing] = useState<Set<string>>(new Set());

  function setText(key: string, val: string) {
    setValues((v) => ({ ...v, [key]: val }));
  }

  function toggleCheckbox(key: string, option: string) {
    setValues((v) => {
      const cur = Array.isArray(v[key]) ? (v[key] as string[]) : [];
      const next = cur.includes(option)
        ? cur.filter((o) => o !== option)
        : [...cur, option];
      return { ...v, [key]: next };
    });
  }

  function findMissing(): Set<string> {
    const m = new Set<string>();
    for (const f of fields) {
      if (!f.required) continue;
      const val = values[f.key];
      const empty = Array.isArray(val) ? val.length === 0 : !String(val).trim();
      if (empty) m.add(f.key);
    }
    return m;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const m = findMissing();
    setMissing(m);
    if (m.size > 0) {
      setStatus("error");
      setErrorMsg("Please fill in the required questions highlighted below.");
      const first = document.querySelector<HTMLElement>("[data-missing='true']");
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setStatus("sending");
    setErrorMsg("");
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Something went wrong. Please try again.");
        return;
      }
      setStatus("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.location.href = REDIRECT_URL;
    } catch {
      setStatus("error");
      setErrorMsg("Network error. Please try again.");
    }
  }

  if (status === "done") {
    return (
      <div className="mx-auto max-w-[760px] px-6 lg:px-10 py-28 text-center">
        <p className="eyebrow">Markit / Pre-Call Snapshot</p>
        <h1 className="font-serif uppercase text-4xl md:text-5xl leading-[1.05] tracking-[-0.02em] mt-4">
          Got it. Thank you.
        </h1>
        <p className="mt-6 text-base md:text-lg leading-relaxed text-muted max-w-xl mx-auto">
          Your answers are with us. We&apos;ll walk into the call already knowing
          both sides of your business, so we can spend the whole time on how to
          grow it. Taking you through now. If nothing happens,{" "}
          <a href={REDIRECT_URL} className="text-[var(--brand-blue)] hover-underline">
            click here
          </a>
          .
        </p>
        <div className="mt-10 mx-auto h-[3px] w-40 rounded-full bg-[var(--hero-gradient)]" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-[760px] px-6 lg:px-10 pb-32">
      <header className="pt-24 pb-12">
        <p className="eyebrow">Markit / Pre-Call Snapshot</p>
        <h1 className="font-serif uppercase text-4xl md:text-6xl leading-[1.03] tracking-[-0.02em] mt-4">
          Before our call
        </h1>
        <p className="mt-6 text-base md:text-lg leading-relaxed text-muted max-w-xl">
          You run two audiences at once, sellers on one side and investors on the
          other. This maps both so we come in fully prepped and spend the call on
          your actual growth levers, not background. Takes about 10 minutes. Short,
          honest answers beat polished ones.
        </p>
      </header>

      {SECTIONS.map((section) => (
        <section key={section.no} className="border-t border-border-soft pt-10 mt-2 mb-2">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10">
            <div className="md:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                {section.title} / {section.no}
              </p>
              {section.blurb && (
                <p className="mt-2 text-[13px] leading-snug text-muted/80 max-w-[220px]">
                  {section.blurb}
                </p>
              )}
            </div>
            <div className="md:col-span-8 space-y-8">
              {section.fields.map((field) => (
                <FieldRow
                  key={field.key}
                  field={field}
                  values={values}
                  missing={missing.has(field.key)}
                  onText={setText}
                  onToggle={toggleCheckbox}
                />
              ))}
            </div>
          </div>
        </section>
      ))}

      <div className="border-t border-border-soft pt-10 mt-2">
        {status === "error" && (
          <p className="mb-5 text-sm font-mono text-red-600">{errorMsg}</p>
        )}
        <button
          type="submit"
          disabled={status === "sending"}
          className="cta-glow inline-flex items-center justify-center rounded-full bg-[var(--brand-blue)] text-white px-8 py-4 text-sm font-medium tracking-tight border border-[var(--brand-blue)] disabled:opacity-60"
        >
          {status === "sending" ? "Sending..." : "Submit snapshot"}
        </button>
        <p className="mt-4 text-xs text-muted font-mono">
          Your answers go straight to the Markit team. Nothing is shared.
        </p>
      </div>
    </form>
  );
}

function FieldRow({
  field,
  values,
  missing,
  onText,
  onToggle,
}: {
  field: Field;
  values: Values;
  missing: boolean;
  onText: (key: string, val: string) => void;
  onToggle: (key: string, option: string) => void;
}) {
  const labelEl = (
    <label className="block text-[15px] leading-snug font-medium text-foreground">
      {field.label}
      {field.required && <span className="text-[var(--brand-blue)]"> *</span>}
    </label>
  );
  const helpEl = field.help ? (
    <p className="mt-1.5 text-[13px] leading-snug text-muted">{field.help}</p>
  ) : null;

  const inputBase =
    "mt-3 w-full rounded-lg border bg-background px-4 py-3 text-[15px] text-foreground placeholder:text-muted/60 outline-none focus:border-[var(--brand-blue)] transition-colors";
  const borderClass = missing ? "border-red-400" : "border-border-soft";

  if (field.type === "checkbox") {
    const selected = Array.isArray(values[field.key]) ? (values[field.key] as string[]) : [];
    return (
      <div data-missing={missing}>
        {labelEl}
        {helpEl}
        <div className="mt-3 flex flex-wrap gap-2.5">
          {field.options?.map((opt) => {
            const on = selected.includes(opt);
            return (
              <button
                key={opt}
                type="button"
                onClick={() => onToggle(field.key, opt)}
                className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                  on
                    ? "bg-foreground text-background border-foreground"
                    : "bg-background text-foreground border-border-soft hover:border-foreground"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (field.type === "long") {
    return (
      <div data-missing={missing}>
        {labelEl}
        {helpEl}
        <textarea
          rows={3}
          value={(values[field.key] as string) ?? ""}
          onChange={(e) => onText(field.key, e.target.value)}
          placeholder={field.placeholder}
          className={`${inputBase} ${borderClass} resize-y min-h-[88px]`}
        />
      </div>
    );
  }

  return (
    <div data-missing={missing}>
      {labelEl}
      {helpEl}
      <input
        type="text"
        value={(values[field.key] as string) ?? ""}
        onChange={(e) => onText(field.key, e.target.value)}
        placeholder={field.placeholder}
        className={`${inputBase} ${borderClass}`}
      />
    </div>
  );
}
