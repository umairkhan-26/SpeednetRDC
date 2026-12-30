// Day and month filters for the admin lists. The business works on Belgian
// time, so "today" and "December" start and end at midnight in Brussels.

const ZONE = "Europe/Brussels";

/** Brussels' distance from UTC at an instant, in ms (one or two hours). */
function offsetAt(instant: number): number {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(instant);
  const n = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return Date.UTC(n("year"), n("month") - 1, n("day"), n("hour"), n("minute")) - Math.floor(instant / 60_000) * 60_000;
}

/** The instant a clock in Brussels shows this day (YYYY-MM-DD) and time (HH:MM). */
export function brusselsInstant(ymd: string, time = "00:00"): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const wall = Date.parse(`${ymd}T${time}:00Z`);
  if (Number.isNaN(wall)) return null;
  // The offset is read again at the result, for the days the clocks change.
  const guess = wall - offsetAt(wall);
  return new Date(wall - offsetAt(guess));
}

/** The instant a calendar day (YYYY-MM-DD) starts in Brussels. */
export function brusselsDayStart(ymd: string): Date | null {
  return brusselsInstant(ymd);
}

/** The calendar day (YYYY-MM-DD) in Brussels at an instant. */
export function brusselsDay(at: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(at);
}

export function brusselsToday(): string {
  return brusselsDay(new Date());
}

export function addDays(ymd: string, days: number): string {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const QUICK_RANGES = ["today", "yesterday", "7", "30", "thisMonth", "lastMonth"] as const;

export interface DateFilterInput {
  range?: string;
  month?: string;
  from?: string;
  /** HH:MM, only used together with `from`. */
  fromTime?: string;
  to?: string;
  /** HH:MM, only used together with `to`; that minute is included. */
  toTime?: string;
}

/** Reads the date filter from a page's search params. */
export function readDateFilter(params: Record<string, string | string[] | undefined>): Required<DateFilterInput> {
  const one = (key: string) => (typeof params[key] === "string" ? params[key] : "");
  return { range: one("range"), month: one("month"), from: one("from"), fromTime: one("fromTime"), to: one("to"), toTime: one("toTime") };
}

/** The orders to show: from (inclusive) to (exclusive), or nothing for "all time". */
export function resolveDateRange(input: DateFilterInput): { from?: Date; to?: Date } {
  const today = brusselsToday();
  if (input.range === "today") return { from: brusselsDayStart(today) ?? undefined, to: brusselsDayStart(addDays(today, 1)) ?? undefined };
  if (input.range === "yesterday") return { from: brusselsDayStart(addDays(today, -1)) ?? undefined, to: brusselsDayStart(today) ?? undefined };
  if (input.range === "thisMonth") return resolveDateRange({ month: today.slice(0, 7) });
  if (input.range === "lastMonth") return resolveDateRange({ month: addDays(`${today.slice(0, 7)}-01`, -1).slice(0, 7) });
  if (input.range === "7" || input.range === "30") return { from: brusselsDayStart(addDays(today, -(Number(input.range) - 1))) ?? undefined };
  if (input.month && /^\d{4}-\d{2}$/.test(input.month)) {
    const [y, m] = input.month.split("-").map(Number);
    if (m >= 1 && m <= 12) {
      const next = m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
      return { from: brusselsDayStart(`${input.month}-01`) ?? undefined, to: brusselsDayStart(`${next}-01`) ?? undefined };
    }
  }
  const from = input.from ? (brusselsInstant(input.from, input.fromTime || undefined) ?? brusselsDayStart(input.from)) : null;
  const end = input.to && input.toTime ? brusselsInstant(input.to, input.toTime) : null;
  const to = end ? new Date(end.getTime() + 60_000) : input.to && brusselsDayStart(input.to) ? brusselsDayStart(addDays(input.to, 1)) : null;
  return { from: from ?? undefined, to: to ?? undefined };
}

// Sales over time for the dashboard charts, in Belgian days (or hours, when
// the chosen period is a single day). Quiet days show as zero.

export interface SaleRow {
  at: Date;
  paid: boolean;
  revenue: number;
  cost: number;
}

export interface SalesPoint {
  /** The day (YYYY-MM-DD) or, by the hour, the instant it starts (ISO). */
  key: string;
  revenue: number;
  profit: number;
  orders: number;
}

const HOUR = 3_600_000;
const round = (n: number) => Math.round(n * 100) / 100;

export function salesSeries(rows: SaleRow[], from: Date, to: Date): { byHour: boolean; points: SalesPoint[] } {
  // 25 hours: the day the clocks go back is still one day.
  const byHour = to.getTime() - from.getTime() <= 25 * HOUR;
  const keyOf = (at: Date) => (byHour ? new Date(Math.floor(at.getTime() / HOUR) * HOUR).toISOString() : brusselsDay(at));
  const points = new Map<string, SalesPoint>();
  const add = (key: string) => points.set(key, { key, revenue: 0, profit: 0, orders: 0 });

  if (byHour) for (let t = Math.floor(from.getTime() / HOUR) * HOUR; t < to.getTime(); t += HOUR) add(new Date(t).toISOString());
  else for (let day = brusselsDay(from); (brusselsDayStart(day)?.getTime() ?? Infinity) < to.getTime(); day = addDays(day, 1)) add(day);

  for (const row of rows) {
    const point = points.get(keyOf(row.at));
    if (!point) continue;
    point.orders++;
    if (row.paid) {
      point.revenue = round(point.revenue + row.revenue);
      point.profit = round(point.profit + row.revenue - row.cost);
    }
  }
  return { byHour, points: [...points.values()] };
}
