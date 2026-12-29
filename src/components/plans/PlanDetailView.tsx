"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Check, Clock, Database, Network, ShieldCheck, ShoppingCart, Signal, Smartphone, Undo2, Wifi } from "lucide-react";
import type { Plan } from "@/lib/types";
import { useCheckoutStore } from "@/lib/store/checkout-store";
import { useCartStore } from "@/lib/store/cart-store";
import { countCartAdd } from "@/components/offers/count-cart-add";
import { MAX_CART_ESIMS } from "@/lib/cart";
import { LinkButton, Button } from "@/components/ui/Button";
import { EsimSalesPausedNotice } from "@/components/checkout/EsimSalesPaused";
import TopUpCoverageNotice from "@/components/checkout/TopUpCoverageNotice";
import PlanCoverage from "@/components/plans/PlanCoverage";
import { useNames } from "@/i18n/use-names";
import { trackMeta } from "@/lib/meta/pixel";

export default function PlanDetailView({
  plan,
  title,
  subtitle,
  iconSlot,
  salesPaused,
  topUpEnabled = false,
}: {
  plan: Plan;
  title: string;
  subtitle: string;
  iconSlot: React.ReactNode;
  salesPaused: boolean;
  /** Offer "Add to my SIM" (physical SIM / top-up feature switched on). */
  topUpEnabled?: boolean;
}) {
  const t = useTranslations("planDetail");
  const cart = useTranslations("cart");
  const addToCart = useCartStore((s) => s.add);
  const [added, setAdded] = useState<"yes" | "full" | null>(null);
  const names = useNames();
  const router = useRouter();
  const startCheckout = useCheckoutStore((s) => s.startCheckout);
  const suggestedIccid = useCheckoutStore((s) => s.suggestedIccid);
  const suggestedCountrySlug = useCheckoutStore((s) => s.suggestedCountrySlug);
  const [choice, setChoice] = useState<"new" | "topup">(topUpEnabled && suggestedIccid ? "topup" : "new");
  const mode = topUpEnabled ? choice : "new";

  const metaParams = { content_ids: [plan.id], content_name: plan.name, content_type: "product", value: plan.price, currency: "EUR" };

  useEffect(() => {
    trackMeta("ViewContent", { content_ids: [plan.id], content_name: plan.name, content_type: "product", value: plan.price, currency: "EUR" });
  }, [plan.id, plan.name, plan.price]);

  function handleBuy() {
    trackMeta("AddToCart", metaParams);
    countCartAdd(plan.id);
    startCheckout(plan, mode);
    // The plan is in the address too, so a refresh or a dropped connection keeps it.
    router.push(`/checkout?plan=${encodeURIComponent(plan.id)}${mode === "topup" ? "&mode=topup" : ""}`);
  }

  function handleAddToCart() {
    const ok = addToCart(plan);
    if (ok) {
      trackMeta("AddToCart", metaParams);
      countCartAdd(plan.id);
    }
    setAdded(ok ? "yes" : "full");
  }

  return (
    <div className="container-page py-12">
      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="flex items-center gap-4">
            {iconSlot}
            <div>
              <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">{title}</h1>
              <p className="text-sm text-muted">{subtitle}</p>
            </div>
          </div>

          {plan.scope === "country" && !plan.zone && (
            <p className="mt-6 rounded-xl bg-orange/5 px-4 py-3 text-sm text-ink">
              {t("multiCountryNote")}{" "}
              <Link href="/regional-plans" className="font-semibold text-orange underline">{t("multiCountryRegional")}</Link>
              {" · "}
              <Link href="/global-plans" className="font-semibold text-orange underline">{t("multiCountryGlobal")}</Link>
            </p>
          )}

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <InfoTile icon={Database} label={t("dataAllowance")} value={names.data(plan.dataAmountGb)} />
            <InfoTile icon={Signal} label={t("validity")} value={names.validity(plan.validityDays)} />
            <InfoTile icon={Network} label={t("network")} value={plan.network} />
            {plan.fairUseGb && <InfoTile icon={Database} label={t("fairUse")} value={t("fairUseValue", { gb: plan.fairUseGb })} />}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <InfoTile icon={Wifi} label={t("hotspot")} value={plan.hotspot ? t("supported") : t("notSupported")} />
            <InfoTile icon={Clock} label={t("activationPolicy")} value={t("activationPolicyValue")} />
            <InfoTile icon={Smartphone} label={t("supportedDevices")} value={t("supportedDevicesValue")} />
            <InfoTile icon={Undo2} label={t("refunds")} value={t("refundsValue")} />
          </div>
        </div>

        <aside className="h-max rounded-2xl border border-line bg-white p-6 lg:sticky lg:top-24">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t("totalPrice")}</p>
          <p className="mt-1 text-3xl font-bold text-orange">{names.price(plan.price)}</p>

          <div className="mt-5 border-t border-line pt-5">
            <PlanCoverage plan={plan} />
          </div>

          {salesPaused ? (
            <EsimSalesPausedNotice />
          ) : (
            <>
              {topUpEnabled && (
                <div className="mt-5 grid grid-cols-2 gap-2 text-sm" role="radiogroup" aria-label={t("whereTitle")}>
                  {(
                    [
                      ["new", t("newEsim"), t("newEsimHint")],
                      ["topup", t("addToSim"), t("addToSimHint")],
                    ] as const
                  ).map(([value, label, hint]) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={choice === value}
                      onClick={() => setChoice(value)}
                      className={`rounded-xl border p-3 text-start ${choice === value ? "border-orange bg-orange/5" : "border-line hover:border-ink/30"}`}
                    >
                      <span className="block font-semibold text-ink">{label}</span>
                      <span className="block text-xs text-muted">{hint}</span>
                    </button>
                  ))}
                </div>
              )}
              {mode === "topup" && <TopUpCoverageNotice plan={plan} simCountrySlug={suggestedCountrySlug} />}
              <Button onClick={handleBuy} className="mt-6 w-full" size="lg">
                {mode === "topup" ? t("buyTopUp") : t("buy")}
              </Button>
              {mode === "new" && (
                <>
                  <Button type="button" variant="outline" onClick={handleAddToCart} className="mt-3 w-full" size="lg">
                    <ShoppingCart className="size-4 shrink-0" aria-hidden />
                    {cart("add")}
                  </Button>
                  <div role="status" className="text-sm">
                    {added === "yes" && (
                      <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-emerald-50 px-4 py-3 text-emerald-800">
                        <Check className="size-4 shrink-0" aria-hidden />
                        {cart("added")}
                        <Link href="/cart" className="font-semibold underline">
                          {cart("view")}
                        </Link>
                      </p>
                    )}
                    {added === "full" && (
                      <p className="mt-3 rounded-xl bg-orange/5 px-4 py-3 text-ink">
                        {cart("full", { max: MAX_CART_ESIMS })}{" "}
                        <Link href="/cart" className="font-semibold text-orange underline">
                          {cart("view")}
                        </Link>
                      </p>
                    )}
                  </div>
                </>
              )}
            </>
          )}
          <LinkButton href="/device-compatibility" variant="outline" size="lg" className="mt-3 w-full">
            {t("checkDevice")}
          </LinkButton>

          {!salesPaused && (
            <div className="mt-5 flex items-center gap-2 text-xs text-muted">
              <ShieldCheck className="size-4 text-orange" />
              {t("instantSecure")}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function InfoTile({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Database;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <Icon className="size-4 text-orange" />
      <p className="mt-2 text-xs text-muted">{label}</p>
      <p className="text-sm font-semibold text-ink">{value}</p>
    </div>
  );
}
