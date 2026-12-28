import Link from "next/link";
import { requireAdminSession } from "@/lib/staff/auth";
import { getAdminT } from "@/i18n/admin";
import { adminDateLocale } from "@/i18n/admin-locale";
import { archivePromoCodeAction, createPromoCodesAction, deletePromoCodeAction, togglePromoCodeAction, updatePromoCodeAction } from "@/lib/promo/admin-actions";
import { countArchivedPromos, getPromoById, listPromoCodes, type PromoStatus } from "@/lib/promo/repository";
import { MAX_BATCH, MAX_NOTE, MAX_PERCENT, MIN_PERCENT } from "@/lib/promo/rules";
import ConfirmButton from "./ConfirmButton";

const CARD = "rounded-2xl border border-line bg-white p-5";
const FIELD = "mt-1 w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-orange";
const LABEL = "block text-sm font-medium text-ink";
const ROW_ACTION = "text-xs font-semibold whitespace-nowrap hover:underline";
const HINT = "mt-1 block text-xs font-normal text-muted";

const STATUS_STYLE: Record<PromoStatus, string> = {
  active: "bg-green-50 text-green-800",
  off: "bg-ink/5 text-muted",
  expired: "bg-red-50 text-red-700",
  usedUp: "bg-orange/10 text-ink",
  archived: "bg-ink/5 text-muted",
};

export default async function AdminPromoCodesPage({ searchParams }: { searchParams: Promise<{ created?: string; error?: string; edit?: string; shown?: string; done?: string }> }) {
  await requireAdminSession();
  const params = await searchParams;
  const t = await getAdminT();
  const s = (key: string, values?: Record<string, string | number>) => t(`promo.${key}`, values);
  const archivedView = params.shown === "archived";
  const editId = /^\d{1,9}$/.test(params.edit ?? "") ? Number(params.edit) : null;
  const [codes, archivedCount, editing] = await Promise.all([listPromoCodes(archivedView), countArchivedPromos(), editId ? getPromoById(editId) : null]);
  const done = ["saved", "archived", "restored", "deleted"].includes(params.done ?? "") ? params.done : null;
  const created = (params.created ?? "").split(",").filter((c) => /^[A-Z0-9-]{3,32}$/.test(c));
  const error = ["code", "numbers", "date", "exists", "nameLocked", "missing"].includes(params.error ?? "") ? params.error : null;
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
      {done && (
        <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
          {s(`done.${done}`)}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {s(`errors.${error}`)}
        </p>
      )}

      <form key={editing?.id ?? "new"} action={editing ? updatePromoCodeAction : createPromoCodesAction} className={`${CARD} space-y-4`}>
        <h2 className="text-lg font-bold text-ink">{editing ? s("editTitle", { code: editing.code }) : s("new")}</h2>
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className={LABEL}>
            {s("percent")}
            <input name="percent" type="number" min={MIN_PERCENT} max={MAX_PERCENT} required defaultValue={editing?.percent} className={FIELD} />
          </label>
          <label className={LABEL}>
            {s("code")}
            <input
              name="code"
              maxLength={32}
              dir="ltr"
              autoComplete="off"
              defaultValue={editing?.code}
              required={Boolean(editing)}
              disabled={Boolean(editing && editing.uses > 0)}
              className={`${FIELD} uppercase disabled:bg-ink/5 disabled:text-muted`}
            />
            {(!editing || editing.uses > 0) && <span className={HINT}>{s(editing ? "errors.nameLocked" : "codeHint")}</span>}
          </label>
          {!editing && (
            <label className={LABEL}>
              {s("quantity")}
              <input name="quantity" type="number" min={1} max={MAX_BATCH} defaultValue={1} className={FIELD} />
              <span className={HINT}>{s("quantityHint", { max: MAX_BATCH })}</span>
            </label>
          )}
          <label className={LABEL}>
            {s("maxUses")}
            <input name="maxUses" type="number" min={1} defaultValue={editing?.maxUses ?? undefined} className={FIELD} />
            <span className={HINT}>{s("maxUsesHint")}</span>
          </label>
          <label className={LABEL}>
            {s("expiresOn")}
            <input name="expiresOn" type="date" defaultValue={editing?.expiresOn ?? undefined} className={FIELD} />
            <span className={HINT}>{s("expiresHint")}</span>
          </label>
          <label className={LABEL}>
            {s("note")}
            <input name="note" maxLength={MAX_NOTE} dir="auto" defaultValue={editing?.note ?? undefined} readOnly={editing?.keepProfit} className={`${FIELD} read-only:bg-ink/5 read-only:text-muted`} />
            <span className={HINT}>{s("noteHint")}</span>
          </label>
        </div>
        <p className="rounded-xl bg-orange/10 px-4 py-3 text-sm text-ink">{s("warning")}</p>
        <button type="submit" className="rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-soft">
          {editing ? t("common.save") : s("generate")}
        </button>
        {editing && (
          <Link href={editing.status === "archived" ? "/admin/promo-codes?shown=archived" : "/admin/promo-codes"} className="ms-4 text-sm font-semibold text-ink hover:underline">
            {t("common.cancel")}
          </Link>
        )}
      </form>

      <nav className="flex flex-wrap gap-2 text-sm">
        {[false, true].map((archived) => (
          <Link
            key={String(archived)}
            href={archived ? "/admin/promo-codes?shown=archived" : "/admin/promo-codes"}
            aria-current={archived === archivedView ? "page" : undefined}
            className={`rounded-full border px-3 py-1 font-medium ${archived === archivedView ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-orange"}`}
          >
            {archived ? s("tabArchived", { count: archivedCount }) : s("tabCurrent")}
          </Link>
        ))}
      </nav>

      {codes.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white py-14 text-center text-sm text-muted">{s(archivedView ? "emptyArchived" : "empty")}</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
              <tr>
                {["code", "percent", "limit", "uses", "expiresOn", "note", "status", "action"].map((column) => (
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
                  <td className="px-4 py-3 whitespace-nowrap text-ink">
                    {promo.maxUses === null ? s("noLimit") : s("people", { count: promo.maxUses })}
                    {promo.maxUses !== null && <span className="block text-xs text-muted">{s("left", { count: Math.max(0, promo.maxUses - promo.uses) })}</span>}
                  </td>
                  <td className="px-4 py-3 text-ink">{promo.uses}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-ink">{promo.expiresOn ? date(promo.expiresOn) : "—"}</td>
                  <td dir="auto" className="px-4 py-3 text-muted">
                    {promo.note ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${STATUS_STYLE[promo.status]}`}>{s(`statuses.${promo.status}`)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                      <Link href={`/admin/promo-codes?edit=${promo.id}${archivedView ? "&shown=archived" : ""}`} className={`${ROW_ACTION} text-orange`}>
                        {s("edit")}
                      </Link>
                      {!archivedView && (
                        <form action={togglePromoCodeAction}>
                          <input type="hidden" name="id" value={promo.id} />
                          <input type="hidden" name="active" value={promo.active ? "no" : "yes"} />
                          <button type="submit" className={`${ROW_ACTION} text-ink`}>
                            {promo.active ? s("turnOff") : s("turnOn")}
                          </button>
                        </form>
                      )}
                      <form action={archivePromoCodeAction}>
                        <input type="hidden" name="id" value={promo.id} />
                        <input type="hidden" name="archive" value={archivedView ? "no" : "yes"} />
                        {archivedView ? (
                          <button type="submit" className={`${ROW_ACTION} text-ink`}>
                            {s("restore")}
                          </button>
                        ) : (
                          <ConfirmButton message={s("confirmArchive", { code: promo.code })} className={`${ROW_ACTION} text-ink`}>
                            {s("archive")}
                          </ConfirmButton>
                        )}
                      </form>
                      <form action={deletePromoCodeAction}>
                        <input type="hidden" name="id" value={promo.id} />
                        {archivedView && <input type="hidden" name="shown" value="archived" />}
                        <ConfirmButton message={s("confirmDelete", { code: promo.code, count: promo.uses })} className={`${ROW_ACTION} text-red-700`}>
                          {s("delete")}
                        </ConfirmButton>
                      </form>
                    </div>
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
