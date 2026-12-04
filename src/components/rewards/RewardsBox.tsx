"use client";

import { useTranslations } from "next-intl";
import { Coins, Gift } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useNames } from "@/i18n/use-names";
import type { CheckoutRewards } from "./use-checkout-rewards";

/** At checkout: the friend discount, and "Use my coins". Nothing while rewards are off. */
export default function RewardsBox({
  rewards,
  spend,
  useCoins,
  onUseCoins,
  hasPromo = false,
}: {
  rewards: CheckoutRewards;
  /** Coins that would go on this order. */
  spend: number;
  useCoins: boolean;
  onUseCoins: (use: boolean) => void;
  hasPromo?: boolean;
}) {
  const t = useTranslations("rewards.checkout");
  const names = useNames();
  if (!rewards.enabled) return null;
  const { friend } = rewards;
  return (
    <div className="space-y-3">
      {friend && !hasPromo && (
        <p role="status" className={`flex items-start gap-2 rounded-2xl border p-4 text-sm ${friend.status === "ok" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-line bg-cream text-muted"}`}>
          <Gift className="mt-0.5 size-4 shrink-0" />
          {friend.status === "ok" ? t("friendApplied", { percent: friend.percent ?? 0 }) : t(friend.status === "customer" ? "friendCustomer" : "friendOrder")}
        </p>
      )}
      {!rewards.signedIn ? (
        <p className="text-sm text-muted">
          <Link href="/login" className="font-semibold text-orange hover:underline">
            {t("signIn")}
          </Link>
        </p>
      ) : (
        rewards.coins > 0 && (
          <label className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4 text-sm text-ink">
            <input type="checkbox" checked={useCoins} onChange={(e) => onUseCoins(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-orange" />
            <span className="flex items-center gap-2">
              <Coins className="size-4 shrink-0 text-orange" />
              {t("useCoins", { coins: spend, value: names.price(spend / 100), balance: rewards.coins })}
            </span>
          </label>
        )
      )}
    </div>
  );
}
