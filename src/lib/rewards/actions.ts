"use server";

import { emailFromStopToken } from "@/lib/reviews/tokens";
import { stopCoinEmails } from "./repository";

/** "Stop these emails", from the link in a coin reminder. */
export async function stopCoinEmailsAction(token: string): Promise<{ ok: boolean }> {
  const email = emailFromStopToken(String(token ?? ""));
  if (!email) return { ok: false };
  try {
    await stopCoinEmails(email);
    return { ok: true };
  } catch (error) {
    console.error("[rewards] Couldn't record an opt-out:", error instanceof Error ? error.message : error);
    return { ok: false };
  }
}
