import { NextResponse } from "next/server";
import { runAutoOffers } from "@/lib/offers/auto";
import { runReminders } from "@/lib/offers/reminders";
import { runAutoReviewEmails } from "@/lib/reviews/request";
import { isAutoRunKey } from "@/lib/offers/tokens";

export const dynamic = "force-dynamic";

/** Called every hour by the cron job; the admin Offers page shows the exact line. */
export async function GET(request: Request) {
  if (!isAutoRunKey(new URL(request.url).searchParams.get("key") ?? "")) return new NextResponse(null, { status: 404 });
  try {
    const offers = await runAutoOffers();
    const reminders = await runReminders();
    // A failure here must not hide what the offers and reminders did.
    const reviews = await runAutoReviewEmails().catch((error) => {
      console.error("[reviews] Automatic review emails failed:", error instanceof Error ? error.message : error);
      return { error: "failed" };
    });
    return NextResponse.json({ ...offers, reminders, reviews });
  } catch (error) {
    console.error("[offers] Automatic offers failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
