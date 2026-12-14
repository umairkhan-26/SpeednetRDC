import Link from "next/link";
import CartMap from "@/components/admin/CartMap";
import { requireAdminSession } from "@/lib/staff/auth";
import { getAdminT } from "@/i18n/admin";
import { adminDateLocale } from "@/i18n/admin-locale";
import { getPlanById } from "@/data/plans";
import { routing } from "@/i18n/routing";
import { sendOfferAction } from "@/lib/offers/admin-actions";
import { AUTO_DELAY_HOURS, AUTO_PERCENT, AUTO_VALID_DAYS } from "@/lib/offers/auto";
import { autoRunKey } from "@/lib/offers/tokens";
import { SITE_URL } from "@/lib/site";
import { dueForOffer, getCartCountries, getCartFigures, listSubscribers, OFFER_BATCH, OFFER_GAP_DAYS } from "@/lib/offers/repository";

const RANGES = [1, 7, 30];
const FIELD = "mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-orange";
const LABEL = "block text-sm font-medium text-ink";

function Table({ headings, rows, empty }: { headings: string[]; rows: (string | number)[][]; empty: string }) {
  if (rows.length === 0) return <p className="rounded-2xl border border-dashed border-line bg-white py-10 text-center text-sm text-muted">{empty}</p>;
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-white">
      <table className="w-full text-sm">
        <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
          <tr>
            {headings.map((h) => (
              <th key={h} className="px-4 py-3 text-start font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-line last:border-0">
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-3 text-ink">
                  <bdi>{cell}</bdi>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function AdminOffersPage({ searchParams }: { searchParams: Promise<{ sent?: string; failed?: string; test?: string; error?: string; days?: string }> }) {
  await requireAdminSession();
  const params = await searchParams;
  const t = await getAdminT();
  const s = (key: string, values?: Record<string, string | number>) => t(`offers.${key}`, values);
  const key = autoRunKey();
  const days = RANGES.find((d) => String(d) === params.days) ?? 30;
  const [subscribers, figures, countries] = await Promise.all([listSubscribers(), getCartFigures(days), getCartCountries(days)]);
  const regions = new Intl.DisplayNames([adminDateLocale(t.locale)], { type: "region" });
  const places = countries.map((c) => ({ code: c.country, name: c.country ? (regions.of(c.country) ?? c.country) : s("unknownCountry"), adds: c.adds }));
  const date = (iso: string) => new Date(iso).toLocaleDateString(adminDateLocale(t.locale), { day: "2-digit", month: "short", year: "numeric" });
  const planName = (id: string) => {
    const plan = getPlanById(id);
    return plan ? `${plan.name} · ${plan.dataAmountGb === "unlimited" ? "∞" : `${plan.dataAmountGb} GB`} · ${plan.validityDays} d` : id;
  };
  const notice =
    params.sent !== undefined
      ? s("sent", { sent: Number(params.sent) || 0, failed: Number(params.failed) || 0 })
      : params.test
        ? s(params.test === "ok" ? "testOk" : "testFailed")
        : params.error === "empty" || params.error === "confirm"
          ? s(`errors.${params.error}`)
          : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">{s("title")}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">{s("subtitle")}</p>
      </div>
      {notice && (
        <p role="status" className="rounded-xl bg-orange/10 px-4 py-3 text-sm font-medium text-ink">
          {notice}
        </p>
      )}

      <Table
        headings={[s("email"), s("language"), s("lookedAt"), s("since"), s("bought"), s("lastOffer")]}
        rows={subscribers.map((p) => [p.email, p.locale, p.planIds.map(planName).join(", ") || "—", date(p.confirmedAt), s(p.bought ? "yes" : "no"), p.lastOfferAt ? date(p.lastOfferAt) : "—"])}
        empty={s("empty")}
      />

      <section className="max-w-2xl space-y-2 rounded-2xl border border-line bg-white p-5">
        <h2 className="text-lg font-bold text-ink">{s("autoTitle")}</h2>
        <p className="text-sm text-muted">{s("autoText", { percent: AUTO_PERCENT, hours: AUTO_DELAY_HOURS, days: AUTO_VALID_DAYS })}</p>
        <p className="text-sm font-medium text-ink">{s("autoSent", { count: subscribers.filter((p) => p.autoOfferAt).length })}</p>
        {key && (
          <>
            <p className="text-sm text-muted">{s("autoCron")}</p>
            <p dir="ltr" className="select-all break-all rounded-lg bg-ink/5 p-3 font-mono text-xs text-ink">{`curl -s "${SITE_URL}/api/offers/auto?key=${key}"`}</p>
          </>
        )}
      </section>

      <form action={sendOfferAction} className="max-w-2xl space-y-4 rounded-2xl border border-line bg-white p-5">
        <h2 className="text-lg font-bold text-ink">{s("write")}</h2>
        <p className="text-sm text-muted">{s("who", { due: dueForOffer(subscribers, "all").length, days: OFFER_GAP_DAYS, max: OFFER_BATCH })}</p>
        <label className={LABEL}>
          {s("language")}
          <select name="locale" defaultValue="all" className={FIELD}>
            <option value="all">{s("allLanguages")}</option>
            {routing.locales.map((l) => (
              <option key={l} value={l}>
                {l} ({dueForOffer(subscribers, l).length})
              </option>
            ))}
          </select>
        </label>
        <label className={LABEL}>
          {s("subject")}
          <input name="subject" maxLength={120} required dir="auto" className={FIELD} />
        </label>
        <label className={LABEL}>
          {s("message")}
          <textarea name="message" rows={6} maxLength={2000} required dir="auto" className={FIELD} />
        </label>
        <label className={LABEL}>
          {s("code")}
          <input name="code" maxLength={32} dir="ltr" autoComplete="off" className={`${FIELD} uppercase`} />
        </label>
        <label className="flex items-start gap-2 text-sm text-ink">
          <input type="checkbox" name="confirm" value="yes" className="mt-0.5 size-4 accent-orange" />
          {s("confirm")}
        </label>
        <div className="flex flex-wrap gap-3">
          <button name="intent" value="test" className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-ink hover:border-orange">
            {s("test")}
          </button>
          <button name="intent" value="send" className="rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-soft">
            {s("send")}
          </button>
        </div>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-ink">{s("figures")}</h2>
        <nav className="flex gap-2">
          {RANGES.map((d) => (
            <Link
              key={d}
              href={`/admin/offers?days=${d}`}
              scroll={false}
              aria-current={d === days ? "page" : undefined}
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${d === days ? "border-orange bg-orange text-white" : "border-line bg-white text-ink"}`}
            >
              {s(`range${d}`)}
            </Link>
          ))}
        </nav>
      </div>
      <p className="max-w-2xl text-sm text-muted">{s("figuresHint")}</p>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <CartMap places={places} label={s("mapLabel")} />
        <Table headings={[s("country"), s("adds")]} rows={places.map((p) => [p.name, p.adds])} empty={s("noFigures")} />
      </div>
      <Table headings={[s("plan"), s("adds"), s("sales")]} rows={figures.map((f) => [planName(f.planId), f.adds, f.sales])} empty={s("noFigures")} />
    </div>
  );
}
