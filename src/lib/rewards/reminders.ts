import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { getAppUrl } from "@/lib/checkout/stripe";
import { sendEmail } from "@/lib/email/send";
import { stopToken } from "@/lib/reviews/tokens";
import { coinReminderEmail } from "./email";
import { claimCoinReminder, getCoinBalance, isRewardsEnabled, listCoinReminders, markCoinReminderSent, releaseCoinReminders, type CoinReminderDue } from "./repository";

/** Only reminders falling due from this day on: no mass email about older ones. */
const SINCE = new Date("2026-12-23T00:00:00Z");
const BATCH = 25;
const PAUSE_MS = 600;
const GIVE_UP_AFTER = 3;

/**
 * Run by the hourly job: reminds customers, 7 days after delivery, that their
 * coins are waiting. One email per order, one per
 * address per run, and none when the coins are already spent.
 */
export async function runCoinReminders(): Promise<{ sent: number; failed: number }> {
  let sent = 0;
  let failed = 0;
  if (!isRewardsEnabled()) return { sent, failed };

  const byEmail = new Map<string, CoinReminderDue[]>();
  for (const due of await listCoinReminders(SINCE)) byEmail.set(due.email, [...(byEmail.get(due.email) ?? []), due]);

  let failuresInRow = 0;
  for (const [email, orders] of [...byEmail].slice(0, BATCH)) {
    const latest = orders[orders.length - 1];
    const stop = stopToken(email);
    if (!stop) break;
    const { available } = await getCoinBalance(email);
    const claimed: number[] = [];
    for (const order of orders) if (await claimCoinReminder(order.orderId, email)) claimed.push(order.orderId);
    if (claimed.length === 0) continue;
    // Already spent: the orders stay marked, so they aren't looked at again.
    if (available <= 0) {
      await markCoinReminderSent(claimed);
      continue;
    }
    const locale = hasLocale(routing.locales, latest.locale) ? latest.locale : routing.defaultLocale;
    const stopUrl = `${getAppUrl()}/${locale}/unsubscribe/${stop}?list=coins`;
    const content = coinReminderEmail({ locale, customerName: latest.customerName, email, coins: available, baseUrl: getAppUrl(), stopUrl });
    const result = await sendEmail({ to: email, ...content, headers: { "List-Unsubscribe": `<${stopUrl}>` }, idempotencyKey: `coin-reminder-${claimed[0]}` });
    if (result.ok) {
      sent++;
      failuresInRow = 0;
      await markCoinReminderSent(claimed);
    } else {
      failed++;
      failuresInRow++;
      await releaseCoinReminders(claimed);
      if (failuresInRow >= GIVE_UP_AFTER) break;
    }
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
  }
  return { sent, failed };
}
