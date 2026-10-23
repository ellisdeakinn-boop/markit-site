// LEGAL TEMPLATE — Reviewed by no one yet. Have a licensed Arizona attorney
// review before this goes live in production. Plain-language template only.

import type { Metadata } from "next";
import LegalShell from "../../components/LegalShell";
import TermsContent, { TERMS_UPDATED } from "./TermsContent";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms that govern your use of markiting.agency and any engagement with Markit. Governed by Arizona law.",
  alternates: { canonical: "/legal/terms" },
  robots: { index: true, follow: true },
};

export default function TermsPage() {
  return (
    <LegalShell
      eyebrow="Legal · 02"
      title="Terms of Service"
      updated={TERMS_UPDATED}
    >
      <TermsContent />
    </LegalShell>
  );
}
