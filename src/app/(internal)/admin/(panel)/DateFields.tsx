"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { DateFilterInput } from "@/lib/staff/date-range";

const FIELD = "rounded-lg border border-line bg-white px-3 py-1.5 text-sm text-ink outline-none focus:border-orange disabled:opacity-40";
const LABEL = "flex flex-col gap-1 text-xs text-muted";

/** Month, or from/to days with optional times. Picking one kind clears the other. */
export default function DateFields({ initial }: { initial: Required<DateFilterInput> }) {
  const t = useTranslations("admin.dates");
  const [f, setF] = useState(initial);
  const set = (changes: Partial<DateFilterInput>) => setF({ ...f, range: "", ...changes });

  return (
    <>
      {/* Keeps a quick choice such as "Last 7 days" when only the search changes. */}
      {f.range && <input type="hidden" name="range" value={f.range} />}
      <label className={LABEL}>
        {t("month")}
        <input type="month" name="month" value={f.month} onChange={(e) => set({ month: e.target.value, from: "", fromTime: "", to: "", toTime: "" })} className={FIELD} />
      </label>
      <label className={LABEL}>
        {t("from")}
        <span className="flex gap-1">
          <input type="date" name="from" value={f.from} max={f.to || undefined} onChange={(e) => set({ from: e.target.value, month: "", ...(e.target.value ? {} : { fromTime: "" }) })} className={FIELD} />
          <input type="time" name="fromTime" aria-label={t("fromTime")} value={f.fromTime} disabled={!f.from} onChange={(e) => set({ fromTime: e.target.value })} className={FIELD} />
        </span>
      </label>
      <label className={LABEL}>
        {t("to")}
        <span className="flex gap-1">
          <input type="date" name="to" value={f.to} min={f.from || undefined} onChange={(e) => set({ to: e.target.value, month: "", ...(e.target.value ? {} : { toTime: "" }) })} className={FIELD} />
          <input type="time" name="toTime" aria-label={t("toTime")} value={f.toTime} disabled={!f.to} onChange={(e) => set({ toTime: e.target.value })} className={FIELD} />
        </span>
      </label>
    </>
  );
}
