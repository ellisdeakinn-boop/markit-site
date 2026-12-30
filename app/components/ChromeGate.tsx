"use client";

import { usePathname } from "next/navigation";

// Routes that should render bare — no header, footer, or sticky CTA.
// The pre-call form is a focused, prospect-facing page; site chrome distracts.
// /done4u is a client document (agreement + intake) handed over by link, so it
// should read as a document rather than a page on the marketing site.
// /post-booking is the same shape: a playbook handed over by link.
// /advisors is a paid-traffic VSL page: one goal, one CTA, no exits.
// /advisors/privacy and /advisors/terms are the funnel's own legal pages, so
// ad traffic stays inside the funnel instead of landing on the main site.
const BARE_ROUTES = [
  "/pre-call-form",
  "/done4u",
  "/post-booking",
  "/advisors",
  "/ai-audit",
  "/ai-audit/book",
  "/advisors/privacy",
  "/advisors/terms",
  "/advisors/booked",
];

export default function ChromeGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (BARE_ROUTES.includes(pathname)) return null;
  return <>{children}</>;
}
