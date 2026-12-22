"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

export interface BuyerView {
  orderId: number;
  name: string;
  email: string;
  plan: string;
  country: string;
  language: string;
  bought: string;
  reviewed: boolean;
  optedOut: boolean;
  lastReview: string | null;
  lastIssues: string | null;
  lastCustom: string | null;
}

type Kind = "review" | "issues" | "custom";
const FIELD = "rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-orange";

/** Pick a template (or write your own), tick the customers, send. Each email goes out in that order's language. */
export default function CustomerEmailForm({
  buyers,
  action,
  emailReady,
  limit,
}: {
  buyers: BuyerView[];
  action: (formData: FormData) => void | Promise<void>;
  emailReady: boolean;
  limit: number;
}) {
  const t = useTranslations("admin");
  const [kind, setKind] = useState<Kind>("review");
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [confirmed, setConfirmed] = useState(false);
  const toggle = (id: number) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const allPicked = buyers.length > 0 && picked.size === buyers.length;
  const tooMany = picked.size > limit;

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="kind" value={kind} />

      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-2 text-sm font-semibold text-ink">{t("customerEmails.template")}</legend>
        {(["review", "issues", "custom"] as const).map((k) => (
          <label key={k} className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium ${kind === k ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-orange"}`}>
            <input type="radio" name="templatePick" checked={kind === k} onChange={() => setKind(k)} className="sr-only" />
            {t(`customerEmails.kinds.${k}`)}
          </label>
        ))}
      </fieldset>
      <p className="text-sm text-muted">{t(`customerEmails.kindHelp.${kind}`)}</p>

      {kind === "custom" && (
        <div className="space-y-3">
          <input name="subject" maxLength={150} placeholder={t("customerEmails.subject")} className={`${FIELD} w-full max-w-xl`} />
          <textarea name="message" rows={6} maxLength={4000} placeholder={t("customerEmails.message")} className={`${FIELD} w-full max-w-xl`} />
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full text-start text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">
                <input
                  type="checkbox"
                  aria-label={t("customerEmails.selectAll")}
                  checked={allPicked}
                  onChange={() => setPicked(allPicked ? new Set() : new Set(buyers.map((b) => b.orderId)))}
                  className="size-4 accent-orange"
                />
              </th>
              {(["order", "customer", "plan", "language", "emails"] as const).map((c) => (
                <th key={c} className="px-4 py-3 font-semibold">
                  {t(`customerEmails.columns.${c}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {buyers.map((b) => (
              <tr key={b.orderId} className="align-top">
                <td className="px-4 py-3">
                  <input type="checkbox" name="orderId" value={b.orderId} checked={picked.has(b.orderId)} onChange={() => toggle(b.orderId)} className="size-4 accent-orange" />
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <p className="font-medium text-ink">ORD-{b.orderId}</p>
                  <p className="text-xs text-muted">{b.bought}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-ink">{b.name}</p>
                  <p className="text-xs text-muted">{b.email}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-ink">{b.plan}</p>
                </td>
                <td className="px-4 py-3 text-xs text-muted">
                  <p className="text-ink">{b.language}</p>
                  <p>{b.country}</p>
                </td>
                <td className="px-4 py-3 text-xs text-muted">
                  {b.reviewed && <p className="font-semibold text-green-700">{t("customerEmails.reviewed")}</p>}
                  {b.optedOut && <p className="font-semibold text-red-700">{t("customerEmails.optedOut")}</p>}
                  {b.lastReview && <p>{t("customerEmails.lastReview", { date: b.lastReview })}</p>}
                  {b.lastIssues && <p>{t("customerEmails.lastIssues", { date: b.lastIssues })}</p>}
                  {b.lastCustom && <p>{t("customerEmails.lastCustom", { date: b.lastCustom })}</p>}
                  {!b.reviewed && !b.optedOut && !b.lastReview && !b.lastIssues && !b.lastCustom && <p>—</p>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <p className="text-sm font-semibold text-ink">{t("customerEmails.selected", { count: picked.size })}</p>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" name="confirm" value="yes" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="size-4 accent-orange" />
          {t("customerEmails.confirm")}
        </label>
        <button
          type="submit"
          disabled={!emailReady || picked.size === 0 || tooMany || !confirmed}
          className="rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-soft disabled:opacity-50"
        >
          {t("customerEmails.send", { count: picked.size })}
        </button>
        {tooMany && <p className="text-sm text-red-700">{t("customerEmails.tooMany", { limit })}</p>}
      </div>
    </form>
  );
}
