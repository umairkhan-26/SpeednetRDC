import { getTranslations } from "next-intl/server";
import { Coins } from "lucide-react";
import { formatTag } from "@/i18n/routing";
import { getNames } from "@/i18n/get-names";
import { Link } from "@/i18n/navigation";
import { getAppUrl } from "@/lib/checkout/stripe";
import { coinsEarnedByOrders, getCoinBalance, getReferralCode } from "@/lib/rewards/repository";
import { EXPIRY_MONTHS, FRIEND_PERCENT, REFERRER_COINS } from "@/lib/rewards/rules";
import InviteLink from "./InviteLink";

/**
 * Coins and "invite a friend". With `orderId`, what that order earned (its
 * private page); without, the signed-in customer's balance (their account).
 * Never breaks the page it is on.
 */
export default async function RewardsCard({ email, locale, orderId }: { email: string; locale: string; orderId?: number }) {
  const t = await getTranslations({ locale, namespace: "rewards.card" });
  const tCongrats = await getTranslations({ locale, namespace: "rewards.congrats" });
  const names = await getNames(locale);
  let data;
  try {
    data = {
      code: await getReferralCode(email),
      balance: orderId === undefined ? await getCoinBalance(email) : null,
      earned: orderId === undefined ? 0 : await coinsEarnedByOrders([orderId]),
    };
  } catch (error) {
    console.error("[rewards] Couldn't show the rewards card:", error instanceof Error ? error.message : error);
    return null;
  }
  const { balance, earned, code } = data;
  const date = (d: Date) => d.toLocaleDateString(formatTag(locale), { day: "numeric", month: "long", year: "numeric" });
  const value = (coins: number) => names.price(coins / 100);

  return (
    <section className="mt-8 rounded-2xl border border-line bg-white p-5 text-sm">
      <p className="flex items-center gap-2 font-semibold text-ink">
        <Coins className="size-4 text-orange" />
        {t("title")}
      </p>
      {balance && (
        <>
          <p className="mt-2 text-2xl font-bold text-ink">
            {t("balance", { coins: balance.available })} <span className="text-base font-medium text-muted">= {value(balance.available)}</span>
          </p>
          {balance.available > 0 && (
            <Link href="/esim-store" className="mt-1 inline-block font-semibold text-orange hover:underline">
              {tCongrats("useNow")} <span aria-hidden className="inline-block rtl:-scale-x-100">→</span>
            </Link>
          )}
          {balance.pending > 0 && (
            <p className="mt-1 text-muted">
              {t("pending", { coins: balance.pending })} {balance.nextArrival && t("nextArrival", { date: date(balance.nextArrival) })}
            </p>
          )}
          {balance.nextExpiry && <p className="mt-1 text-muted">{t("expires", { date: date(balance.nextExpiry) })}</p>}
          <p className="mt-2 text-muted">{t("how", { months: EXPIRY_MONTHS })}</p>
        </>
      )}
      {earned > 0 && <p className="mt-2 text-ink">{t("earned", { coins: earned, value: value(earned) })}</p>}
      <p className="mt-4 font-semibold text-ink">{t("inviteTitle")}</p>
      <p className="mt-1 text-muted">{t("inviteText", { percent: FRIEND_PERCENT, coins: REFERRER_COINS, value: value(REFERRER_COINS) })}</p>
      <InviteLink url={`${getAppUrl()}/${locale}?ref=${code}`} />
    </section>
  );
}
