"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2, Tag, X } from "lucide-react";

export interface AppliedPromo {
  code: string;
  percent: number;
}

const ERRORS: Record<string, string> = { invalid: "errorInvalid", tooMany: "errorTooMany", order: "errorOrder" };

/** "Promo code" box above the pay button. Enter applies the code; it never submits the order. */
export default function PromoCodeField({
  promo,
  items,
  onChange,
}: {
  promo: AppliedPromo | null;
  /** What is being bought: some codes don't go on every plan. */
  items: { planId: string; quantity: number }[];
  onChange: (promo: AppliedPromo | null) => void;
}) {
  const t = useTranslations("checkout.promo");
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function apply() {
    if (!code.trim() || checking) return;
    setChecking(true);
    setError(null);
    try {
      const response = await fetch("/api/checkout/promo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, items }) });
      const body = await response.json();
      if (response.ok) {
        onChange({ code: body.code, percent: body.percent });
        setCode("");
      } else setError(ERRORS[body.error] ?? "errorGeneric");
    } catch {
      setError("errorGeneric");
    }
    setChecking(false);
  }

  if (promo) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
        <p role="status" className="flex items-center gap-2 font-medium">
          <Tag className="size-4 shrink-0" />
          {t("applied", { code: promo.code, percent: promo.percent })}
        </p>
        <button type="button" onClick={() => onChange(null)} className="inline-flex shrink-0 items-center gap-1 font-semibold underline">
          <X className="size-3.5" />
          {t("remove")}
        </button>
      </div>
    );
  }

  return (
    <div>
      <label htmlFor="promo-code" className="text-sm font-medium text-ink">
        {t("label")}
      </label>
      <div className="mt-1.5 flex gap-2">
        <input
          id="promo-code"
          value={code}
          maxLength={40}
          dir="ltr"
          autoComplete="off"
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            void apply();
          }}
          className="min-w-0 flex-1 rounded-xl border border-line bg-white px-4 py-2.5 text-sm uppercase text-ink outline-none focus:border-orange"
        />
        <button
          type="button"
          onClick={() => void apply()}
          disabled={!code.trim() || checking}
          className="inline-flex shrink-0 items-center gap-2 rounded-full border border-ink/20 px-5 text-sm font-semibold text-ink hover:bg-ink/5 disabled:opacity-50"
        >
          {checking && <Loader2 className="size-4 animate-spin" />}
          {t("apply")}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-sm text-red-600">
          {t(error)}
        </p>
      )}
    </div>
  );
}
