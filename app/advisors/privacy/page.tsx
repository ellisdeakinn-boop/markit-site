import type { Metadata } from "next";
import LegalShell from "../../components/LegalShell";
import PrivacyContent, { PRIVACY_UPDATED } from "../../legal/privacy/PrivacyContent";

// Funnel copy of the Privacy Policy. Same text as /legal/privacy, but rendered bare
// (BARE_ROUTES in app/components/ChromeGate.tsx) with a back link to /advisors,
// so ad traffic that opens the policy can get straight back to the funnel.

export const metadata: Metadata = {
  title: "Privacy Policy",
  alternates: { canonical: "/legal/privacy" },
  robots: { index: false, follow: false },
};

export default function AdvisorPrivacyPage() {
  return (
    <LegalShell
      eyebrow="Legal · 01"
      title="Privacy Policy"
      updated={PRIVACY_UPDATED}
      back={{ href: "/advisors", label: "Back to the advisor page" }}
      compact
    >
      <PrivacyContent />
    </LegalShell>
  );
}
