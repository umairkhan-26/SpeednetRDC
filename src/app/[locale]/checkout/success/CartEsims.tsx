"use client";

import { useLocale, useTranslations } from "next-intl";
import { CheckCircle2, Clock, Loader2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { LinkButton } from "@/components/ui/Button";
import type { OrderStatusResult } from "@/lib/api/checkout";
import { useNames } from "@/i18n/use-names";
import Fireworks from "@/components/rewards/Fireworks";

/** After paying for several eSIMs: one line each, with the link to its own private page (and QR code). */
export default function CartEsims({ esims, coins = 0 }: { esims: NonNullable<OrderStatusResult["esims"]>; coins?: number }) {
  const t = useTranslations("checkout.success");
  const tCongrats = useTranslations("rewards.congrats");
  const locale = useLocale();
  const names = useNames();

  return (
    <div className="w-full max-w-xl">
      <Fireworks id={`cart-${esims[0]?.orderId}`} />
      <CheckCircle2 className="mx-auto size-10 text-emerald-600" aria-hidden />
      <h1 className="mt-3 text-3xl font-light tracking-tight text-ink">{t("cartTitle", { count: esims.length })}</h1>
      <p className="mt-2 text-muted">{t("cartText")}</p>
      {coins > 0 && (
        <p className="mt-4 rounded-2xl border-2 border-orange/40 bg-white p-4 text-ink">
          <span className="block font-bold">{tCongrats("title")}</span>
          {tCongrats("cartCoins", { coins, value: names.price(coins / 100) })}
        </p>
      )}

      <ul className="mt-6 space-y-3 text-start">
        {esims.map((esim, index) => {
          const ready = esim.provisioningStatus === "provisioned";
          const failed = esim.provisioningStatus === "failed";
          return (
            <li key={esim.orderId} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-semibold text-ink">{t("esimNumber", { number: index + 1, id: esim.orderId })}</p>
                <p className="text-sm text-muted">{esim.plan ? names.planName(esim.plan) : esim.planName}</p>
                <p className={`mt-1 flex items-center gap-1.5 text-xs font-semibold ${ready ? "text-emerald-700" : "text-orange"}`}>
                  {ready ? <CheckCircle2 className="size-3.5" aria-hidden /> : failed ? <Clock className="size-3.5" aria-hidden /> : <Loader2 className="size-3.5 animate-spin" aria-hidden />}
                  {ready ? t("esimReady") : failed ? t("esimDelayed") : t("esimPreparing")}
                </p>
              </div>
              {esim.accessToken && (ready || failed) && (
                // A full page load: the order page's address is private.
                <LinkButton href={`/${locale}/order/${esim.accessToken}`} fullPageLoad variant={ready ? "primary" : "outline"}>
                  {t("openEsim")}
                </LinkButton>
              )}
            </li>
          );
        })}
      </ul>

      <Link href="/help" className="mt-6 inline-block text-sm font-semibold text-orange hover:underline">
        {t("getHelp")}
      </Link>
    </div>
  );
}
