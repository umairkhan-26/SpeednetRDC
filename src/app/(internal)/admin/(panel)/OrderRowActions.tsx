"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { archiveOrderAction, deleteOrderAction, unarchiveOrderAction } from "@/lib/staff/order-admin-actions";

/**
 * Archive (hide from the lists, keep everywhere else) and, where allowed,
 * delete for good. Paid real orders only get Archive.
 */
export default function OrderRowActions({
  orderId,
  archived = false,
  canDelete,
  wholePayment = false,
}: {
  orderId: number;
  archived?: boolean;
  canDelete: boolean;
  wholePayment?: boolean;
}) {
  const t = useTranslations("admin");
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  function run(action: () => Promise<{ ok: boolean; message: string }>, confirmKey?: string) {
    if (confirmKey && !window.confirm(t(confirmKey, { id: orderId }))) return;
    setResult(null);
    startTransition(async () => setResult(await action()));
  }

  const linkClass = "text-xs font-semibold hover:underline disabled:opacity-50";

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-3">
        {archived ? (
          <button type="button" disabled={isPending} className={`${linkClass} text-ink`} onClick={() => run(() => unarchiveOrderAction(orderId))}>
            {t("orderActions.restore")}
          </button>
        ) : (
          <button type="button" disabled={isPending} className={`${linkClass} text-ink`} onClick={() => run(() => archiveOrderAction(orderId, wholePayment), "orderActions.confirmArchive")}>
            {t("orderActions.archive")}
          </button>
        )}
        {canDelete && (
          <button type="button" disabled={isPending} className={`${linkClass} text-red-700`} onClick={() => run(() => deleteOrderAction(orderId), "orderActions.confirmDelete")}>
            {t("orderActions.delete")}
          </button>
        )}
      </div>
      {isPending && <span className="text-xs text-muted">{t("common.working")}</span>}
      {result && <span className={`max-w-56 text-end text-xs ${result.ok ? "text-green-700" : "text-red-700"}`}>{result.message}</span>}
    </div>
  );
}
