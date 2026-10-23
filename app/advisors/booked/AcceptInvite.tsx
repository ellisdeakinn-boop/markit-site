// "How to accept the invite" pictures for /advisors/booked. Drawn in code, not
// screenshots, so they stay sharp and never show another company's branding.
// The desktop version shows on md and up, the phone version below md.

const FROM = "Ellis Deakin, Markit";
const SUBJECT = "Invitation: Markit ad services discovery call";

function Rsvp({ size = "md" }: { size?: "sm" | "md" }) {
  const pad = size === "sm" ? "px-3 py-1.5 text-[13px]" : "px-4 py-2 text-sm";
  return (
    <div className="flex items-center gap-2">
      <span className={`relative rounded-full bg-[var(--brand-blue)] text-white font-medium ${pad} ring-4 ring-[var(--adv-brass)]/60`}>
        Yes
      </span>
      <span className={`rounded-full border border-black/15 text-black/55 ${pad}`}>Maybe</span>
      <span className={`rounded-full border border-black/15 text-black/55 ${pad}`}>No</span>
    </div>
  );
}

function Pointer({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-3 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--adv-brass-ink)]">
      <span aria-hidden>↑</span>
      {children}
    </p>
  );
}

export function AcceptInviteDesktop() {
  return (
    <div className="hidden md:block mx-auto max-w-[760px] rounded-[10px] border border-[var(--border)] bg-white text-left shadow-[0_30px_70px_-40px_rgba(0,0,0,0.35)] overflow-hidden" role="img" aria-label="An email inbox on a computer with the call invitation open. Click Yes next to Going? to accept it.">
      <div className="flex items-center gap-1.5 px-4 py-3 border-b border-[var(--border)] bg-[var(--adv-stone)]">
        <span className="w-2.5 h-2.5 rounded-full bg-black/15" />
        <span className="w-2.5 h-2.5 rounded-full bg-black/15" />
        <span className="w-2.5 h-2.5 rounded-full bg-black/15" />
        <span className="ml-3 h-5 flex-1 rounded bg-white border border-[var(--border)]" />
      </div>
      <div className="grid grid-cols-[160px_1fr]">
        <div className="border-r border-[var(--border)] p-4 grid gap-3 content-start">
          <span className="h-3 w-20 rounded bg-black/10" />
          <span className="h-3 w-24 rounded bg-[var(--brand-blue)]/25" />
          <span className="h-3 w-16 rounded bg-black/10" />
          <span className="h-3 w-20 rounded bg-black/10" />
        </div>
        <div className="p-6">
          <p className="font-serif text-[20px] leading-snug">{SUBJECT}</p>
          <div className="mt-3 flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/advisors/ellis-headshot.jpg" alt="" className="w-8 h-8 rounded-full object-cover object-[50%_22%]" />
            <span className="text-sm text-black/70">{FROM}</span>
          </div>
          <div className="mt-6 rounded-[8px] border border-[var(--border)] p-5">
            <p className="text-sm text-black/55">Your call time · 45 minutes · Video call</p>
            <div className="mt-4 flex items-center gap-4">
              <span className="text-sm font-medium">Going?</span>
              <Rsvp />
            </div>
            <Pointer>Click Yes</Pointer>
          </div>
          <div className="mt-5 grid gap-2">
            <span className="h-2.5 w-full rounded bg-black/[0.06]" />
            <span className="h-2.5 w-4/5 rounded bg-black/[0.06]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function AcceptInviteMobile() {
  return (
    <div className="md:hidden mx-auto w-[270px] rounded-[34px] border-[6px] border-black bg-white text-left shadow-[0_30px_70px_-40px_rgba(0,0,0,0.45)] overflow-hidden" role="img" aria-label="An email app on a phone with the call invitation open. Tap Yes to accept it.">
      <div className="mx-auto mt-2 h-4 w-20 rounded-full bg-black" />
      <div className="px-4 pt-4 pb-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-black/45">Inbox</p>
        <p className="mt-2 font-serif text-[16px] leading-snug">{SUBJECT}</p>
        <div className="mt-3 flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/advisors/ellis-headshot.jpg" alt="" className="w-7 h-7 rounded-full object-cover object-[50%_22%]" />
          <span className="text-[13px] text-black/70">{FROM}</span>
        </div>
        <div className="mt-5 rounded-[10px] border border-[var(--border)] p-4">
          <p className="text-[12px] text-black/55">Your call time · 45 min</p>
          <p className="mt-3 text-[13px] font-medium">Going?</p>
          <div className="mt-2">
            <Rsvp size="sm" />
          </div>
          <Pointer>Tap Yes</Pointer>
        </div>
        <div className="mt-4 grid gap-2">
          <span className="h-2 w-full rounded bg-black/[0.06]" />
          <span className="h-2 w-3/4 rounded bg-black/[0.06]" />
        </div>
      </div>
    </div>
  );
}
