import Link from "next/link";

type LegalShellProps = {
  eyebrow: string;
  title: string;
  updated: string;
  children: React.ReactNode;
  // Where the back link goes. Defaults to the Markit homepage; funnel copies
  // (e.g. /advisors/privacy) point it back at their own funnel page.
  back?: { href: string; label: string };
  // Bare routes have no site header, so drop the top padding that clears it.
  compact?: boolean;
};

export default function LegalShell({
  eyebrow,
  title,
  updated,
  children,
  back = { href: "/", label: "Back to Markit" },
  compact = false,
}: LegalShellProps) {
  return (
    <section className="bg-background">
      <div className={`mx-auto max-w-[920px] px-6 lg:px-10 ${compact ? "pt-12 lg:pt-16" : "pt-40 lg:pt-48"} pb-24 lg:pb-32`}>
        <div className="mb-12 flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
            {eyebrow}
          </span>
          <Link
            href={back.href}
            className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted hover-underline"
          >
            ← {back.label}
          </Link>
        </div>

        <h1 className="font-serif uppercase text-5xl md:text-7xl leading-[1.02] tracking-[-0.02em]">
          {title}
        </h1>
        <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-muted mt-6">
          Last updated · {updated}
        </p>

        <div className="legal-body mt-16 max-w-[680px] text-foreground/85 leading-[1.7]">
          {children}
        </div>
      </div>
    </section>
  );
}
