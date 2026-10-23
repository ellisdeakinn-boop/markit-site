import type { Metadata } from "next";
import LegalShell from "../../components/LegalShell";
import TermsContent, { TERMS_UPDATED } from "../../legal/terms/TermsContent";

// Funnel copy of the Terms of Service. Same text as /legal/terms, but rendered bare
// (BARE_ROUTES in app/components/ChromeGate.tsx) with a back link to /advisors,
// so ad traffic that opens the policy can get straight back to the funnel.

export const metadata: Metadata = {
  title: "Terms of Service",
  alternates: { canonical: "/legal/terms" },
  robots: { index: false, follow: false },
};

export default function AdvisorTermsPage() {
  return (
    <LegalShell
      eyebrow="Legal · 02"
      title="Terms of Service"
      updated={TERMS_UPDATED}
      back={{ href: "/advisors", label: "Back to the advisor page" }}
      compact
    >
      <TermsContent />
    </LegalShell>
  );
}
