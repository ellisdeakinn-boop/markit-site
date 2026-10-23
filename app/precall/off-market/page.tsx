// Bespoke pre-call page for the off-market real estate prospect (two-sided:
// home sellers + investors/developers). Shareable at /precall/off-market.
// Unlinked and noindex; the URL is the access.

import type { Metadata } from "next";
import OffMarketForm from "./OffMarketForm";

export const metadata: Metadata = {
  title: "Before our call / Markit",
  description:
    "A quick two-sided snapshot so the Markit team comes into your call fully prepped.",
  robots: { index: false, follow: false },
  alternates: { canonical: null },
};

export default function OffMarketPrecallPage() {
  return <OffMarketForm />;
}
