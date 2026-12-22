"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { sendIssuesEmailAction } from "@/lib/reviews/admin-actions";

/** Emails the customer "Are you having any issues with your eSIM?", with the support and WhatsApp links. */
export default function SimCheckButton({ orderId, email }: { orderId: number; email: string }) {
  const t = useTranslations("admin");
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  function send() {
    if (!window.confirm(t("simCheck.confirm", { id: orderId, email }))) return;
    setResult(null);
    startTransition(async () => setResult(await sendIssuesEmailAction(orderId)));
  }

  return (
    <div className="mt-2">
      <button type="button" disabled={isPending} onClick={send} className="rounded-full border border-orange px-3 py-1 text-xs font-semibold text-orange hover:bg-orange/10 disabled:opacity-50">
        {isPending ? t("common.sending") : t("simCheck.button")}
      </button>
      {result && <p className={`mt-1 max-w-48 text-xs ${result.ok ? "text-green-700" : "text-red-700"}`}>{result.message}</p>}
    </div>
  );
}
