import type { Metadata } from "next";
import BookingWidget from "../BookingWidget";
import "../audit.css";

// Booking page the AI audit follow-up emails link to. The link carries the
// contact's first name, email and phone so the calendar form is filled in.
// Copy spec: AutmnOS clients/markit/drafts/2026-12-29-landing-page-ai-audit.md
// Rendered bare via BARE_ROUTES in ChromeGate.tsx.

export const metadata: Metadata = {
  title: "Pick A Time For Your AI Audit Call",
  robots: { index: false, follow: false },
};

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function BookPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  return (
    <div className="relative min-h-screen overflow-hidden bg-black text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_0%,rgba(0,116,255,0.5)_0%,rgba(0,116,255,0)_70%)]"
      />
      <div className="relative mx-auto max-w-[1040px] px-4 sm:px-5 pt-5 pb-16 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand-v2/wordmark-white.png" alt="Markit" className="mx-auto h-5 w-auto" />
        <h1 className="mx-auto mt-8 max-w-[700px] text-[30px] sm:text-[48px] font-bold leading-[1.05] tracking-[-0.03em] text-balance">
          Pick A Time For Your <span className="aa-grad">AI Audit Call</span>
        </h1>
        <p className="mx-auto mt-4 max-w-[560px] text-[16px] sm:text-[19px] leading-relaxed text-white/85 text-balance">
          It&apos;s a 30 minute call. We&apos;ll go through your audit, what we&apos;d fix first and what we&apos;d do after that.
        </p>
        <div className="aa-ring mx-auto mt-8 max-w-[964px]">
          <BookingWidget firstName={one(q.first_name)} email={one(q.email)} phone={one(q.phone)} />
        </div>
      </div>
    </div>
  );
}
