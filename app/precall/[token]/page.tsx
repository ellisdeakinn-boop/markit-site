// Personal pre-call page: /precall/<token>. The token is minted when the
// prospect's Calendly booking lands, so by the time they arrive here we know
// who they are, their niche, the services they want, and their own words for
// the bottleneck. The form is tailored accordingly and never re-asks what the
// booking already answered. Unlinked and noindex; the token is the access.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PreCallForm from "../../pre-call-form/PreCallForm";
import { buildSections } from "../../pre-call-form/fields";
import { getProspectByToken } from "../../lib/hub";

export const metadata: Metadata = {
  title: "Before our call / Markit",
  description: "A few questions before the call.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
  alternates: { canonical: null },
};

export const dynamic = "force-dynamic";

function str(v: unknown): string {
  if (Array.isArray(v)) return v.filter(Boolean).join(", ").trim();
  return (v ?? "").toString().trim();
}

function list(v: unknown): string[] {
  if (Array.isArray(v)) return v.map((x) => String(x)).filter(Boolean);
  return String(v ?? "")
    .split(/\n|,/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export default async function PersonalPrecallPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const prospect = await getProspectByToken(token);
  if (!prospect) notFound();

  if (prospect.completed) {
    return (
      <div className="mx-auto max-w-[760px] px-6 lg:px-10 py-28 text-center">
        <p className="eyebrow">Markit / Pre-Call Snapshot</p>
        <h1 className="font-serif uppercase text-4xl md:text-5xl leading-[1.05] tracking-[-0.02em] mt-4">
          You&apos;re all set, {prospect.firstName}.
        </h1>
        <p className="mt-6 text-base md:text-lg leading-relaxed text-muted max-w-xl mx-auto">
          Your answers are in and we&apos;ve already gone through them. Nothing
          else to do before the call.
        </p>
        <Link
          href="/"
          className="mt-10 inline-flex items-center gap-2 text-sm hover-underline"
        >
          <span aria-hidden>&larr;</span> Back to Markit
        </Link>
      </div>
    );
  }

  const a = prospect.answers ?? {};
  const sections = buildSections({
    niche: prospect.niche,
    services: list(a.services),
    bottleneck: str(a.bottleneck),
    revenueBand: str(a.revenue_band),
  });

  return (
    <PreCallForm
      sections={sections}
      prefill={{
        contact_name: prospect.name,
        contact_email: prospect.email ?? "",
      }}
      token={token}
      niche={prospect.niche}
      personal={{ firstName: prospect.firstName, callAt: prospect.callAt }}
    />
  );
}
