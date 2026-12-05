"use server";

import { confirmSubscriber, stopSubscriber } from "./repository";
import { readOfferToken } from "./tokens";

/** The button on the page an offer email links to. */
export async function offerLinkAction(token: string): Promise<{ ok: boolean }> {
  const link = readOfferToken(String(token));
  if (!link) return { ok: false };
  if (link.action === "confirm") return { ok: await confirmSubscriber(link.id) };
  await stopSubscriber(link.id);
  return { ok: true };
}
