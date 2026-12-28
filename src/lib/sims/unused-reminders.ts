import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { getAppUrl } from "@/lib/checkout/stripe";
import { sendEmail } from "@/lib/email/send";
import { fromMySQLDateTime, getPool, toMySQLDateTime } from "@/lib/staff/db";
import { orderPlanName } from "@/data/plans";
import { refreshSimStatus } from "./refresh";
import { getSoldSimsByIccid, type SimSnapshot } from "./repository";
import { usageStatus } from "./status";
import { unusedSimEmail } from "./unused-email";

/** Only SIMs delivered from this day on: no mass email to older customers. */
const SINCE = new Date("2026-12-26T00:00:00Z");
const AFTER_DAYS = 3;
/** Few per hourly run: each one asks Transatel for its current status. */
const BATCH = 5;
const DAY = 86_400_000;

export interface Due extends RowDataPacket {
  id: number;
  iccid: string;
  plan_id: string | null;
  plan_name: string;
  customer_name: string;
  customer_email: string;
  access_token: string | null;
  locale: string | null;
  product_type: "esim" | "physical_sim";
  provisioned_at: string | null;
  delivered_at: string | null;
}

/** "used", "unused", or null when we can't tell (then nothing is sent). */
export function usedState(snapshot: SimSnapshot | null): "used" | "unused" | null {
  if (!snapshot || snapshot.error) return null;
  const { dataTotalKb: total, dataRemainingKb: left } = snapshot;
  if (total !== null && left !== null && left < total) return "used";
  const usage = usageStatus(snapshot);
  // An ended plan needs no more checking.
  if (usage === "expired") return "used";
  if (usage === "not_used") return "unused";
  if (usage === "active" && total !== null && left !== null) return "unused";
  return null;
}

/** Where each email notes which orders it has dealt with. */
type Log = "unused_sim_reminders" | "outside_coverage_reminders";

/** Delivered orders this email hasn't dealt with yet, delivered at least `afterDays` days ago. */
export async function listDue(log: Log, afterDays: number, now: Date): Promise<Due[]> {
  const pool = await getPool();
  const [rows] = await pool.query<Due[]>(
    `SELECT o.id, o.iccid, o.plan_id, o.plan_name, o.customer_name, o.customer_email, o.access_token, o.locale,
            o.product_type, o.provisioned_at, o.delivered_at
     FROM orders o
     LEFT JOIN ${log} r ON r.order_id = o.id
     WHERE o.status = 'completed' AND o.iccid IS NOT NULL AND o.product_type <> 'topup' AND o.no_reminders = 0
       AND LEFT(o.stripe_checkout_session_id, 8) = 'cs_live_'
       AND (r.order_id IS NULL OR (r.outcome = 'retry' AND r.checked_at < ?))
     ORDER BY r.checked_at, o.id`,
    [toMySQLDateTime(new Date(now.getTime() - DAY))]
  );
  return rows.filter((row) => {
    const stamp = row.product_type === "physical_sim" ? row.delivered_at : row.provisioned_at;
    const delivered = stamp ? new Date(fromMySQLDateTime(stamp)) : null;
    return delivered !== null && delivered >= SINCE && now.getTime() - delivered.getTime() >= afterDays * DAY;
  });
}

/** Takes the order for this run, so two runs can't both email it. */
export async function claim(log: Log, row: Due, now: Date): Promise<boolean> {
  const pool = await getPool();
  const at = toMySQLDateTime(now);
  const [added] = await pool.query<ResultSetHeader>(`INSERT IGNORE INTO ${log} (order_id, outcome, checked_at) VALUES (?, 'checking', ?)`, [row.id, at]);
  if (added.affectedRows === 1) return true;
  const [again] = await pool.query<ResultSetHeader>(`UPDATE ${log} SET outcome = 'checking', checked_at = ? WHERE order_id = ? AND outcome = 'retry'`, [at, row.id]);
  return again.affectedRows === 1;
}

export async function finish(log: Log, orderId: number, outcome: "sent" | "used" | "retry"): Promise<void> {
  const pool = await getPool();
  await pool.query(`UPDATE ${log} SET outcome = ?, checked_at = ? WHERE order_id = ?`, [outcome, toMySQLDateTime(new Date()), orderId]);
}

/**
 * Run by the hourly job: asks customers whose SIM is still unused 3 days after
 * delivery whether everything is all right. One email per order.
 */
export async function runUnusedSimReminders(now = new Date()): Promise<{ sent: number; used: number; retry: number }> {
  const result = { sent: 0, used: 0, retry: 0 };
  for (const row of (await listDue("unused_sim_reminders", AFTER_DAYS, now)).slice(0, BATCH)) {
    if (!(await claim("unused_sim_reminders", row, now))) continue;
    let outcome: "sent" | "used" | "retry" = "retry";
    const refreshed = await refreshSimStatus(row.iccid);
    const state = refreshed.ok ? usedState((await getSoldSimsByIccid(row.iccid))[0]?.snapshot ?? null) : null;
    if (state === "used") outcome = "used";
    if (state === "unused") {
      const content = unusedSimEmail({
        locale: row.locale,
        customerName: row.customer_name,
        planName: orderPlanName(row.plan_id, row.plan_name),
        orderNumber: `ORD-${row.id}`,
        accessToken: row.access_token,
        physical: row.product_type === "physical_sim",
        baseUrl: getAppUrl(),
      });
      const email = await sendEmail({ to: row.customer_email, ...content, idempotencyKey: `unused-sim-${row.id}` });
      if (email.ok) outcome = "sent";
    }
    await finish("unused_sim_reminders", row.id, outcome);
    result[outcome]++;
  }
  return result;
}
