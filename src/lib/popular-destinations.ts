// Which countries the footer lists first: the ones whose plans sell most.
import type { RowDataPacket } from "mysql2/promise";
import { getPlanForOrder } from "@/data/plans";
import { LIVE_ORDER_SQL } from "@/lib/checkout/order-kind";
import { getPool, toMySQLDateTime } from "@/lib/staff/db";

/** Sales counted: the last 90 days, so the list follows what sells now. */
const WINDOW_DAYS = 90;
const REFRESH_MS = 10 * 60_000;

let ranked: string[] = [];
let refreshedAt = 0;
let refreshing: Promise<void> | null = null;

async function refresh(): Promise<void> {
  try {
    const pool = await getPool();
    const [rows] = await pool.query<(RowDataPacket & { plan_id: string; sold: number })[]>(
      `SELECT plan_id, COUNT(*) AS sold FROM orders
       WHERE status = 'completed' AND plan_id IS NOT NULL AND created_at > ? AND ${LIVE_ORDER_SQL}
       GROUP BY plan_id`,
      [toMySQLDateTime(new Date(Date.now() - WINDOW_DAYS * 24 * 60 * 60_000))]
    );
    const sales = new Map<string, number>();
    for (const row of rows) {
      const slug = getPlanForOrder(row.plan_id)?.countrySlug;
      if (slug) sales.set(slug, (sales.get(slug) ?? 0) + Number(row.sold));
    }
    ranked = [...sales].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([slug]) => slug);
  } catch (error) {
    console.error("[popular] Couldn't read the best sellers:", error instanceof Error ? error.message : error);
  }
}

/**
 * Country slugs by number of eSIMs sold, best first; empty until known.
 * Answers at once from memory and refreshes behind the page, so the footer
 * never waits for the database.
 */
export function bestSellingCountries(): string[] {
  if (!refreshing && Date.now() - refreshedAt > REFRESH_MS) {
    refreshing = refresh().finally(() => {
      refreshedAt = Date.now();
      refreshing = null;
    });
  }
  return ranked;
}
