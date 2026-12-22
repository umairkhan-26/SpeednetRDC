// Day and month filters for the admin lists. The business works on Belgian
// time, so "today" and "December" start and end at midnight in Brussels.

const ZONE = "Europe/Brussels";

/** The instant a calendar day (YYYY-MM-DD) starts in Brussels. */
export function brusselsDayStart(ymd: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return null;
  const guess = new Date(`${ymd}T00:00:00Z`);
  if (Number.isNaN(guess.getTime())) return null;
  // At UTC midnight Brussels already shows 01:00 or 02:00: that is its offset.
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "numeric", hourCycle: "h23" }).format(guess));
  return new Date(guess.getTime() - hour * 3_600_000);
}

export function brusselsToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(new Date());
}

function addDays(ymd: string, days: number): string {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export interface DateFilterInput {
  range?: string;
  month?: string;
  from?: string;
  to?: string;
}

/** The orders to show: from (inclusive) to (exclusive), or nothing for "all time". */
export function resolveDateRange(input: DateFilterInput): { from?: Date; to?: Date } {
  const today = brusselsToday();
  if (input.range === "today") return { from: brusselsDayStart(today) ?? undefined, to: brusselsDayStart(addDays(today, 1)) ?? undefined };
  if (input.range === "7" || input.range === "30") return { from: brusselsDayStart(addDays(today, -(Number(input.range) - 1))) ?? undefined };
  if (input.month && /^\d{4}-\d{2}$/.test(input.month)) {
    const [y, m] = input.month.split("-").map(Number);
    if (m >= 1 && m <= 12) {
      const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
      return { from: brusselsDayStart(`${input.month}-01`) ?? undefined, to: brusselsDayStart(`${next}-01`) ?? undefined };
    }
  }
  const from = input.from ? brusselsDayStart(input.from) : null;
  const to = input.to ? brusselsDayStart(addDays(input.to, 1)) : null;
  return { from: from ?? undefined, to: to ?? undefined };
}
