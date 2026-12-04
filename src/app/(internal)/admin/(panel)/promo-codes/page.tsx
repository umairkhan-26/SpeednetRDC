import { requireAdminSession } from "@/lib/staff/auth";
import { getAdminT } from "@/i18n/admin";
import { adminDateLocale } from "@/i18n/admin-locale";
import { createPromoCodesAction, togglePromoCodeAction } from "@/lib/promo/admin-actions";
import { listPromoCodes, type PromoStatus } from "@/lib/promo/repository";
import { MAX_BATCH, MAX_NOTE, MAX_PERCENT, MIN_PERCENT } from "@/lib/promo/rules";

const CARD = "rounded-2xl border border-line bg-white p-5";
const FIELD = "mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-orange";
const LABEL = "block text-sm font-medium text-ink";
const HINT = "mt-1 block text-xs font-normal text-muted";

const STATUS_STYLE: Record<PromoStatus, string> = {
  active: "bg-green-50 text-green-800",
  off: "bg-ink/5 text-muted",
  expired: "bg-red-50 text-red-700",
  usedUp: "bg-orange/10 text-ink",
};

export default async function AdminPromoCodesPage({ searchParams }: { searchParams: Promise<{ created?: string; error?: string }> }) {
  await requireAdminSession();
  const params = await searchParams;
  const t = await getAdminT();
  const s = (key: string, values?: Record<string, string | number>) => t(`promo.${key}`, values);
  const codes = await listPromoCodes();
  const created = (params.created ?? "").split(",").filter((c) => /^[A-Z0-9-]{3,32}$/.test(c));
  const error = ["code", "numbers", "date", "exists"].includes(params.error ?? "") ? params.error : null;
  const date = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString(adminDateLocale(t.locale), { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">{s("title")}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">{s("subtitle")}</p>
      </div>

      {created.length > 0 && (
        <div role="status" className="rounded-2xl bg-green-50 p-4 text-sm text-green-800">
          <p className="font-semibold">{s("created", { count: created.length })}</p>
          <p dir="ltr" className="mt-2 select-all break-words font-mono text-ink">
            {created.join("  ")}
          </p>
        </div>
      )}
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {s(`errors.${error}`)}
        </p>
      )}

      <form action={createPromoCodesAction} className={`${CARD} space-y-4`}>
        <h2 className="text-lg font-bold text-ink">{s("new")}</h2>
        <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className={LABEL}>
            {s("percent")}
            <input name="percent" type="number" min={MIN_PERCENT} max={MAX_PERCENT} required className={FIELD} />
          </label>
          <label className={LABEL}>
            {s("code")}
            <input name="code" maxLength={32} dir="ltr" autoComplete="off" className={`${FIELD} uppercase`} />
            <span className={HINT}>{s("codeHint")}</span>
          </label>
          <label className={LABEL}>
            {s("quantity")}
            <input name="quantity" type="number" min={1} max={MAX_BATCH} defaultValue={1} className={FIELD} />
            <span className={HINT}>{s("quantityHint", { max: MAX_BATCH })}</span>
          </label>
          <label className={LABEL}>
            {s("maxUses")}
            <input name="maxUses" type="number" min={1} className={FIELD} />
            <span className={HINT}>{s("maxUsesHint")}</span>
          </label>
          <label className={LABEL}>
            {s("expiresOn")}
            <input name="expiresOn" type="date" className={FIELD} />
            <span className={HINT}>{s("expiresHint")}</span>
          </label>
          <label className={LABEL}>
            {s("note")}
            <input name="note" maxLength={MAX_NOTE} dir="auto" className={FIELD} />
            <span className={HINT}>{s("noteHint")}</span>
          </label>
        </div>
        <p className="rounded-xl bg-orange/10 px-4 py-3 text-sm text-ink">{s("warning")}</p>
        <button type="submit" className="rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-soft">
          {s("generate")}
        </button>
      </form>

      {codes.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white py-14 text-center text-sm text-muted">{s("empty")}</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
              <tr>
                {["code", "percent", "uses", "expiresOn", "note", "status", "action"].map((column) => (
                  <th key={column} className="px-4 py-3 text-start font-semibold">
                    {s(column)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {codes.map((promo) => (
                <tr key={promo.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-mono text-ink">
                    <bdi dir="ltr">{promo.code}</bdi>
                  </td>
                  <td className="px-4 py-3 text-ink">
                    <bdi dir="ltr">{promo.percent}%</bdi>
                  </td>
                  <td className="px-4 py-3 text-ink">
                    <bdi dir="ltr">{promo.maxUses === null ? promo.uses : `${promo.uses} / ${promo.maxUses}`}</bdi>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-ink">{promo.expiresOn ? date(promo.expiresOn) : "—"}</td>
                  <td dir="auto" className="px-4 py-3 text-muted">
                    {promo.note ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${STATUS_STYLE[promo.status]}`}>{s(`statuses.${promo.status}`)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <form action={togglePromoCodeAction}>
                      <input type="hidden" name="id" value={promo.id} />
                      <input type="hidden" name="active" value={promo.status === "off" ? "yes" : "no"} />
                      <button type="submit" className="rounded-full border border-ink/20 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-ink hover:bg-ink/5">
                        {promo.status === "off" ? s("turnOn") : s("turnOff")}
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
