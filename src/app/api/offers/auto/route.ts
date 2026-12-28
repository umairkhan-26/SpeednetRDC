import { NextResponse } from "next/server";
import { runAutoOffers } from "@/lib/offers/auto";
import { runReminders } from "@/lib/offers/reminders";
import { runAutoReviewEmails } from "@/lib/reviews/request";
import { runCoinReminders } from "@/lib/rewards/reminders";
import { runOutsideCoverageReminders } from "@/lib/sims/outside-reminders";
import { runUnusedSimReminders } from "@/lib/sims/unused-reminders";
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
    const coins = await runCoinReminders().catch((error) => {
      console.error("[rewards] Coin reminder emails failed:", error instanceof Error ? error.message : error);
      return { error: "failed" };
    });
    const unusedSims = await runUnusedSimReminders().catch((error) => {
      console.error("[sims] Unused SIM emails failed:", error instanceof Error ? error.message : error);
      return { error: "failed" };
    });
    const outsideCoverage = await runOutsideCoverageReminders().catch((error) => {
      console.error("[sims] Outside coverage emails failed:", error instanceof Error ? error.message : error);
      return { error: "failed" };
    });
    return NextResponse.json({ ...offers, reminders, reviews, coins, unusedSims, outsideCoverage });
  } catch (error) {
    console.error("[offers] Automatic offers failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
