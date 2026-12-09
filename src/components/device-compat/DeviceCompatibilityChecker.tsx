"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, CheckCircle2, Smartphone } from "lucide-react";
import { BRAND_COLORS, BrandMark, GoogleG } from "@/components/ui/BrandLogos";
import { clsx } from "clsx";
import { deviceBrands, listModelsForBrand, checkCompatibility } from "@/lib/device-compatibility";
import type { DeviceBrand } from "@/lib/types";

// Each brand shown with its own logo, so visitors find theirs at a glance.
const brandIcons: Partial<Record<DeviceBrand, React.ReactNode>> = {
  Apple: <BrandMark name="apple" color="#000" className="size-8" />,
  Samsung: <BrandMark name="samsung" color={BRAND_COLORS.samsung} className="h-4 w-[84px] max-w-full" />,
  Google: <GoogleG className="size-8" />,
  Xiaomi: <BrandMark name="xiaomi" color={BRAND_COLORS.xiaomi} className="size-8" />,
  Motorola: <BrandMark name="motorola" color={BRAND_COLORS.motorola} className="size-8" />,
};

// Translated model labels and notes, matched on the catalogue's English model
// name; models not listed (plain product names) are shown as they are.
type ModelText = { model: string; label: string; notes?: string };

export default function DeviceCompatibilityChecker() {
  const t = useTranslations("deviceChecker");
  const modelText = new Map((t.raw("models") as ModelText[]).map((m) => [m.model, m]));
  const modelLabel = (model: string) => modelText.get(model)?.label ?? model;
  const [brand, setBrand] = useState<DeviceBrand | null>(null);
  const [model, setModel] = useState<string>("");

  const models = brand ? listModelsForBrand(brand) : [];
  const result = brand && model ? checkCompatibility(brand, model) : undefined;

  function selectBrand(next: DeviceBrand) {
    setBrand(next);
    setModel("");
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
        <div>
          <p className="text-sm font-semibold text-ink">{t("pickBrand")}</p>
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {deviceBrands.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => selectBrand(b)}
                className={clsx(
                  "flex flex-col items-center gap-2.5 rounded-2xl border px-2 py-4 text-xs font-semibold transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-16px_rgba(10,10,10,0.4)]",
                  brand === b
                    ? "border-orange bg-orange/10 text-orange"
                    : "border-line text-ink hover:border-orange/40",
                )}
              >
                <span className="flex h-8 items-center justify-center">{brandIcons[b] ?? <Smartphone className="size-7 text-ink/70" strokeWidth={1.5} />}</span>
                {b === "Other" ? t("otherBrand") : b}
              </button>
            ))}
          </div>
        </div>

        {brand && (
          <div className="mt-8">
            <p className="text-sm font-semibold text-ink">{t("selectModel")}</p>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="mt-4 w-full rounded-lg border border-line bg-white px-4 py-3 text-sm outline-none focus:border-orange"
            >
              <option value="">{t("chooseModel")}</option>
              {models.map((m) => (
                <option key={m.model} value={m.model}>
                  {modelLabel(m.model)}
                </option>
              ))}
            </select>
          </div>
        )}

        {result && (
          <div
            className={clsx(
              "mt-6 flex items-start gap-3 rounded-xl border p-4",
              result.esimCompatible
                ? "border-emerald-200 bg-emerald-50"
                : "border-amber-200 bg-amber-50",
            )}
          >
            {result.esimCompatible ? (
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
            ) : (
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600" />
            )}
            <div>
              <p className={clsx("font-semibold", result.esimCompatible ? "text-emerald-800" : "text-amber-800")}>
                {result.esimCompatible ? t("compatible") : t("mayNotSupport")}
              </p>
              <p className={clsx("mt-1 text-sm", result.esimCompatible ? "text-emerald-700" : "text-amber-700")}>
                {result.esimCompatible
                  ? t("compatibleText", { model: modelLabel(result.model) })
                  : result.notes
                    ? (modelText.get(result.model)?.notes ?? result.notes)
                    : t("unconfirmedText", { model: modelLabel(result.model) })}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
