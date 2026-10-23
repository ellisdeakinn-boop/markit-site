import { NextResponse, type NextRequest } from "next/server";
import { getProspectByEmail } from "../../lib/hub";

export const runtime = "nodejs";

// Bridge from the booking-confirmed page to the personal precall page.
// Calendly's redirect gives us the invitee email in the URL; the webhook that
// creates the prospect record lands within a few seconds of booking. We look
// the email up (with one short retry to cover that race) and send them to
// their personal page, falling back to the generic form so nobody dead-ends.

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("e")?.trim().toLowerCase();
  const generic = new URL("/pre-call-form", req.url);
  if (!email) return NextResponse.redirect(generic);

  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await sleep(1500);
    const prospect = await getProspectByEmail(email);
    if (prospect?.precallToken) {
      return NextResponse.redirect(
        new URL(`/precall/${prospect.precallToken}`, req.url),
      );
    }
  }
  return NextResponse.redirect(generic);
}
