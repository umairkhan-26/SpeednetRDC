// When the three reminder emails go: the next morning, then day 4 and day 9,
// counted in Brussels days. Pure, so scripts/test-rewards.mjs can check it.

export const REMINDER_DAYS = [1, 4, 9] as const;
/** Nothing is sent after this many days. */
export const REMINDER_LAST_DAY = 10;
/** Sent between 09:00 and 11:59, Brussels time (the cron job runs hourly). */
const FROM_HOUR = 9;
const TO_HOUR = 12;

function brussels(date: Date): { day: number; hour: number } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Brussels", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" })
      .formatToParts(date)
      .map((p) => [p.type, p.value])
  );
  return { day: Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)) / 86_400_000, hour: Number(parts.hour) };
}

/** Which reminder (1, 2 or 3) is due now, or null. `sent` is how many already went. */
export function dueReminder(sent: number, start: Date, lastSent: Date | null, now: Date): 1 | 2 | 3 | null {
  if (sent >= REMINDER_DAYS.length) return null;
  const today = brussels(now);
  if (today.hour < FROM_HOUR || today.hour >= TO_HOUR) return null;
  const age = today.day - brussels(start).day;
  if (age < REMINDER_DAYS[sent] || age > REMINDER_LAST_DAY) return null;
  // Never two within two days, even after the cron job was off for a while.
  if (lastSent && today.day - brussels(lastSent).day < 2) return null;
  return (sent + 1) as 1 | 2 | 3;
}
