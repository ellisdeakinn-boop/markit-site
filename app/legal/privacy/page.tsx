// LEGAL TEMPLATE — Reviewed by no one yet. Have a licensed Arizona attorney
// review before this goes live in production. Plain-language template only.

import type { Metadata } from "next";
import LegalShell from "../../components/LegalShell";
import PrivacyContent, { PRIVACY_UPDATED } from "./PrivacyContent";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Markit collects, uses, and protects your information. Aligned with Arizona consumer protection and breach-notification law.",
  alternates: { canonical: "/legal/privacy" },
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <LegalShell
      eyebrow="Legal · 01"
      title="Privacy Policy"
      updated={PRIVACY_UPDATED}
    >
      <PrivacyContent />
    </LegalShell>
  );
}
