// The automatic offer: as soon as someone confirms their email they get their
// own one-use code (the hourly run catches any that failed). Once per person. Run by the Hostinger cron
// job through /api/offers/auto.
import { getPlanById } from "@/data/plans";
import { sendEmail } from "@/lib/email/send";
import { discountKeepsProfit } from "@/lib/promo/profit";
import { createPromoCodes, findPromoByNote } from "@/lib/promo/repository";
import { autoOfferEmail } from "./email";
import { claimForAutoOffer, dueForOffer, listSubscribers, releaseAutoOffer, type Subscriber } from "./repository";

export const AUTO_PERCENT = 10;
export const AUTO_DELAY_HOURS = 0;
/** Long enough for the last reminder (day 9). */
export const AUTO_VALID_DAYS = 10;
const AUTO_BATCH = 20;

/** The person's code, made once. */
export async function codeFor(subscriberId: number, validUntil = ""): Promise<{ code: string; expiresOn: string } | null> {
  const note = `Automatic offer ${subscriberId}`;
  const existing = await findPromoByNote(note);
  // An earlier code is reused unless it would run out too soon.
  if (existing?.expiresOn && existing.expiresOn >= validUntil) return { code: existing.code, expiresOn: existing.expiresOn };
  const expiresOn = new Date(Date.now() + AUTO_VALID_DAYS * 86_400_000).toISOString().slice(0, 10);
  const [code] = await createPromoCodes({ code: null, quantity: 1, percent: AUTO_PERCENT, maxUses: 1, expiresOn, note, createdBy: null, keepProfit: true });
  return code ? { code, expiresOn } : null;
}

/** Sends one person their code. False when it didn't go (they can be tried again). */
export async function sendAutoOffer(person: Subscriber): Promise<boolean> {
  if (!(await claimForAutoOffer(person.id))) return false;
  let ok = false;
  try {
    const promo = await codeFor(person.id);
    // Name a plan they looked at only if the code really works on it.
    const plan = person.planIds.map(getPlanById).find((p) => p && discountKeepsProfit(AUTO_PERCENT, [{ plan: p, quantity: 1 }])) ?? null;
    const content = promo && (await autoOfferEmail(person.id, person.locale, { ...promo, percent: AUTO_PERCENT, plan }));
    if (content) {
      const result = await sendEmail({
        to: person.email,
        subject: content.subject,
        html: content.html,
        text: content.text,
        headers: { "List-Unsubscribe": `<${content.stopUrl}>` },
      });
      ok = result.ok;
    }
  } catch (error) {
    console.error(`[offers] Automatic offer to subscriber ${person.id} failed:`, error instanceof Error ? error.message : error);
  }
  if (!ok) await releaseAutoOffer(person.id, person.lastOfferAt);
  return ok;
}

/** Right after someone confirms their email. The hourly run picks up anyone this misses. */
export async function sendWelcomeOffer(id: number): Promise<void> {
  const person = (await listSubscribers()).find((s) => s.id === id);
  if (person && !person.bought && !person.autoOfferAt) await sendAutoOffer(person);
}

export async function runAutoOffers(): Promise<{ sent: number; failed: number }> {
  const confirmedBefore = Date.now() - AUTO_DELAY_HOURS * 3_600_000;
  const due = dueForOffer(await listSubscribers(), "all")
    .filter((s) => !s.autoOfferAt && new Date(s.confirmedAt).getTime() <= confirmedBefore)
    .slice(0, AUTO_BATCH);
  let sent = 0;
  let failed = 0;
  for (const person of due) {
    if (await sendAutoOffer(person)) sent++;
    else failed++;
  }
  return { sent, failed };
}
