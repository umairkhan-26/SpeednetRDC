// Three reminder emails with a 10% code, over ten days, to people who reached
// checkout and didn't pay (unless they ticked "don't email me"), and to
// confirmed subscribers who put a plan in their cart. Run by the same hourly
// cron job as the automatic offer. One series per email address, ever; it stops
// when they buy or unsubscribe.
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getPlanById } from "@/data/plans";
import { LIVE_ORDER_SQL } from "@/lib/checkout/order-kind";
import { sendEmail } from "@/lib/email/send";
import { discountKeepsProfit } from "@/lib/promo/profit";
import { fromMySQLDateTime, getPool, toMySQLDateTime } from "@/lib/staff/db";
import { AUTO_PERCENT, codeFor } from "./auto";
import { autoOfferEmail } from "./email";
import { dueReminder, REMINDER_DAYS, REMINDER_LAST_DAY } from "./schedule";

/** Nothing from before the checkout told people about these emails. */
const SINCE = new Date("2026-12-16T18:00:00Z");
const BATCH = 40;
const DAY = 86_400_000;
/** An address that never signed up is deleted this long after its series began. */
const KEEP_DAYS = 90;

interface OrderRow extends RowDataPacket {
  email: string;
  plan_id: string | null;
  locale: string | null;
  created_at: string;
  no_reminders: number;
}
interface SubscriberRow extends RowDataPacket {
  id: number;
  email: string;
  locale: string;
  plan_ids: string;
  status: "pending" | "confirmed" | "stopped" | "reminder";
  confirmed_at: string | null;
  reminder_stage: number;
  reminder_start: string | null;
  reminder_sent_at: string | null;
}

const date = (value: string) => new Date(fromMySQLDateTime(value));

/** Puts new unpaid checkouts and cart sign-ups in line. Returns who said no. */
async function enrol(since: Date): Promise<Set<string>> {
  const pool = await getPool();
  const [orders] = await pool.query<OrderRow[]>(
    `SELECT LOWER(customer_email) AS email, plan_id, locale, created_at, no_reminders FROM orders
     WHERE status IN ('pending', 'failed') AND product_type <> 'physical_sim' AND ${LIVE_ORDER_SQL} AND created_at >= ?
     ORDER BY created_at`,
    [toMySQLDateTime(since)]
  );
  const optedOut = new Set(orders.filter((o) => o.no_reminders).map((o) => o.email));
  const [subscribers] = await pool.query<SubscriberRow[]>("SELECT * FROM offer_subscribers");
  const known = new Map(subscribers.map((s) => [s.email.toLowerCase(), s]));

  for (const order of orders) {
    if (optedOut.has(order.email)) continue;
    const existing = known.get(order.email);
    if (!existing) {
      await pool.query<ResultSetHeader>(
        `INSERT IGNORE INTO offer_subscribers (email, locale, plan_ids, status, created_at, reminder_start)
         VALUES (?, ?, ?, 'reminder', ?, ?)`,
        [order.email, order.locale ?? "en", order.plan_id ?? "", order.created_at, order.created_at]
      );
      known.set(order.email, { email: order.email } as SubscriberRow);
    } else if (existing.status === "confirmed" && !existing.reminder_start) {
      await pool.query("UPDATE offer_subscribers SET reminder_start = ? WHERE id = ? AND reminder_start IS NULL", [order.created_at, existing.id]);
      existing.reminder_start = order.created_at;
    }
  }
  // Confirmed, and they had something in their cart.
  await pool.query("UPDATE offer_subscribers SET reminder_start = confirmed_at WHERE status = 'confirmed' AND reminder_start IS NULL AND plan_ids <> '' AND confirmed_at >= ?", [
    toMySQLDateTime(since),
  ]);
  return optedOut;
}

export async function runReminders(now = new Date()): Promise<{ sent: number; failed: number }> {
  const pool = await getPool();
  const since = new Date(Math.max(SINCE.getTime(), now.getTime() - (REMINDER_LAST_DAY + 1) * DAY));
  await pool.query("DELETE FROM offer_subscribers WHERE status = 'reminder' AND reminder_start < ?", [toMySQLDateTime(new Date(now.getTime() - KEEP_DAYS * DAY))]);
  const optedOut = await enrol(since);

  const [rows] = await pool.query<SubscriberRow[]>(
    "SELECT * FROM offer_subscribers WHERE status IN ('confirmed', 'reminder') AND reminder_start IS NOT NULL AND reminder_stage < ? AND reminder_start >= ?",
    [REMINDER_DAYS.length, toMySQLDateTime(since)]
  );
  const due = rows.flatMap((row) => {
    const stage = dueReminder(row.reminder_stage, date(row.reminder_start!), row.reminder_sent_at ? date(row.reminder_sent_at) : null, now);
    return stage && !optedOut.has(row.email.toLowerCase()) ? [{ row, stage }] : [];
  });
  if (due.length === 0) return { sent: 0, failed: 0 };

  // Compared here, not in SQL: the live tables have different collations.
  const [paid] = await pool.query<(RowDataPacket & { email: string; last: string })[]>(
    "SELECT LOWER(customer_email) AS email, MAX(created_at) AS last FROM orders WHERE status IN ('completed', 'refunded') AND LOWER(customer_email) IN (?) GROUP BY LOWER(customer_email)",
    [due.map((d) => d.row.email.toLowerCase())]
  );
  const lastPaid = new Map(paid.map((o) => [o.email, date(String(o.last)).getTime()]));

  let sent = 0;
  let failed = 0;
  for (const { row, stage } of due) {
    if (sent + failed >= BATCH) break;
    // Bought since (a day's slack for the order that started it all): finished.
    if ((lastPaid.get(row.email.toLowerCase()) ?? 0) >= date(row.reminder_start!).getTime() - DAY) {
      await pool.query("UPDATE offer_subscribers SET reminder_stage = ? WHERE id = ?", [REMINDER_DAYS.length, row.id]);
      continue;
    }
    // Claimed first, so two runs can't both send it.
    const [claim] = await pool.query<ResultSetHeader>(
      "UPDATE offer_subscribers SET reminder_stage = ?, reminder_sent_at = ? WHERE id = ? AND reminder_stage = ? AND status IN ('confirmed', 'reminder')",
      [stage, toMySQLDateTime(now), row.id, row.reminder_stage]
    );
    if (claim.affectedRows !== 1) continue;
    let ok = false;
    try {
      // Still valid on the day of the last reminder.
      const until = new Date(now.getTime() + (REMINDER_DAYS[2] - REMINDER_DAYS[stage - 1]) * DAY).toISOString().slice(0, 10);
      const promo = await codeFor(row.id, until);
      const plan = row.plan_ids.split(",").map(getPlanById).find((p) => p && discountKeepsProfit(AUTO_PERCENT, [{ plan: p, quantity: 1 }])) ?? null;
      const content =
        promo && (await autoOfferEmail(row.id, row.locale, { ...promo, percent: AUTO_PERCENT, plan }, { stage, fromCheckout: row.status === "reminder" }));
      if (content) {
        const result = await sendEmail({
          to: row.email,
          subject: content.subject,
          html: content.html,
          text: content.text,
          headers: { "List-Unsubscribe": `<${content.stopUrl}>` },
        });
        ok = result.ok;
      }
    } catch (error) {
      console.error(`[offers] Reminder ${stage} to subscriber ${row.id} failed:`, error instanceof Error ? error.message : error);
    }
    if (ok) sent++;
    else {
      failed++;
      await pool.query("UPDATE offer_subscribers SET reminder_stage = ?, reminder_sent_at = ? WHERE id = ?", [
        row.reminder_stage,
        row.reminder_sent_at,
        row.id,
      ]);
    }
  }
  return { sent, failed };
}
