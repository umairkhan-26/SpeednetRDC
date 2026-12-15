"use server";

import { sendWelcomeOffer } from "./auto";
import { confirmSubscriber, stopSubscriber } from "./repository";
import { readOfferToken } from "./tokens";

/** The button on the page an offer email links to. */
export async function offerLinkAction(token: string): Promise<{ ok: boolean }> {
  const link = readOfferToken(String(token));
  if (!link) return { ok: false };
  if (link.action === "confirm") {
    const ok = await confirmSubscriber(link.id);
    // The 10% code goes out now; if it can't, the hourly run sends it.
    if (ok) await sendWelcomeOffer(link.id).catch((error) => console.error("[offers] Welcome offer failed:", error));
    return { ok };
  }
  await stopSubscriber(link.id);
  return { ok: true };
}
