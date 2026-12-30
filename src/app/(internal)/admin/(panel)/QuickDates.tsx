import Link from "next/link";
import { QUICK_RANGES, type DateFilterInput } from "@/lib/staff/date-range";
import { adminDateLocale } from "@/i18n/admin-locale";
import type { AdminTranslator } from "@/i18n/admin";

export const hasDates = (f: DateFilterInput) => Boolean(f.range || f.month || f.from || f.to);

/** The chosen period in words, on Belgian time. */
export function periodLabel(range: { from?: Date; to?: Date }, t: AdminTranslator): string {
  const { from, to } = range;
  if (!from && !to) return t("dates.allTime");
  const zone = { timeZone: "Europe/Brussels" } as const;
  const isMidnight = (at: Date) => new Intl.DateTimeFormat("en-GB", { ...zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(at) === "00:00";
  const withTime = Boolean((from && !isMidnight(from)) || (to && !isMidnight(to)));
  const say = (at: Date) =>
    at.toLocaleString(adminDateLocale(t.locale), { ...zone, day: "numeric", month: "short", year: "numeric", ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}) });
  const first = from && say(from);
  const last = to && say(new Date(to.getTime() - 1));
  if (first && last) return first === last ? first : `${first} – ${last}`;
  return first ? t("dates.since", { date: first }) : t("dates.until", { date: last ?? "" });
}

/** One-click periods. `keep` holds the page's other filters. */
export default function QuickDates({ path, filter, keep = {}, t }: { path: string; filter: DateFilterInput; keep?: Record<string, string>; t: AdminTranslator }) {
  const href = (range?: string) => {
    const query = new URLSearchParams(Object.entries({ ...keep, ...(range ? { range } : {}) }).filter(([, value]) => value)).toString();
    return query ? `${path}?${query}` : path;
  };
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className="text-muted">{t("dates.quick")}</span>
      {QUICK_RANGES.map((r) => (
        <Link key={r} href={href(r)} className={`rounded-full border px-3 py-1 font-medium ${filter.range === r ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-orange"}`}>
          {t(`dates.range.${r}`)}
        </Link>
      ))}
      {hasDates(filter) && (
        <Link href={href()} className="font-semibold text-orange hover:underline">
          {t("dates.clear")}
        </Link>
      )}
    </div>
  );
}
