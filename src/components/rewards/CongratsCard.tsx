import { getTranslations } from "next-intl/server";
import { PartyPopper, Star } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { getNames } from "@/i18n/get-names";
import { getAppUrl } from "@/lib/checkout/stripe";
import type { CheckoutOrder } from "@/lib/checkout/orders-repository";
import { canReview } from "@/lib/reviews/eligibility";
import { googleReviewUrl } from "@/lib/reviews/google";
import { getReviewForOrder } from "@/lib/reviews/repository";
import { reviewToken } from "@/lib/reviews/tokens";
import { coinsEarnedByOrders, getReferralCode, isRewardsEnabled } from "@/lib/rewards/repository";
import { FRIEND_PERCENT, REFERRER_COINS } from "@/lib/rewards/rules";
import Fireworks from "./Fireworks";
import InviteLink from "./InviteLink";

/** How long after ordering the order page still congratulates. */
export const CONGRATS_HOURS = 24;

/** Top of the order page: a thin strip saying what was won, so the QR code stays close. */
export async function CongratsBanner({ order, locale }: { order: CheckoutOrder; locale: string }) {
  const t = await getTranslations({ locale, namespace: "rewards.congrats" });
  const names = await getNames(locale);

  const coins = isRewardsEnabled() ? await coinsEarnedByOrders([order.id]).catch(() => 0) : 0;

  return (
    <>
      <Fireworks id={`order-${order.id}`} />
      <section className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border-2 border-orange bg-orange/10 px-4 py-3">
        <div className="flex flex-[1_1_16rem] items-center gap-3">
          <PartyPopper className="size-7 shrink-0 text-orange" aria-hidden />
          <div>
            <h2 className="font-bold text-ink">{t("title")}</h2>
            {coins > 0 && <p className="text-sm font-semibold text-ink">{t("won", { coins, value: names.price(coins / 100) })}</p>}
          </div>
        </div>
        {coins > 0 && (
          <Link href="/esim-store" className="rounded-full bg-orange px-4 py-2 text-sm font-semibold text-white hover:bg-orange-soft">
            {t("useNow")} <span aria-hidden className="inline-block rtl:-scale-x-100">→</span>
          </Link>
        )}
      </section>
    </>
  );
}

/** Under the eSIM: the buyer's invite link. */
export async function CongratsInvite({ order, locale }: { order: CheckoutOrder; locale: string }) {
  if (!isRewardsEnabled()) return null;
  const code = await getReferralCode(order.customerEmail).catch(() => null);
  if (!code) return null;
  const t = await getTranslations({ locale, namespace: "rewards.congrats" });
  const tCard = await getTranslations({ locale, namespace: "rewards.card" });
  const names = await getNames(locale);
  return (
    <section className="mt-8 rounded-2xl border-2 border-orange/40 bg-white p-5 text-sm">
      <h2 className="text-base font-bold text-ink">{t("inviteHeading")}</h2>
      <p className="mt-1 text-muted">{tCard("inviteText", { percent: FRIEND_PERCENT, coins: REFERRER_COINS, value: names.price(REFERRER_COINS / 100) })}</p>
      <InviteLink url={`${getAppUrl()}/${locale}?ref=${code}`} compact />
    </section>
  );
}

/** Under the eSIM: the invitation to review. Nothing is ever offered for it. */
export default async function CongratsCard({ order, locale }: { order: CheckoutOrder; locale: string }) {
  const t = await getTranslations({ locale, namespace: "rewards.congrats" });
  const delivered = order.productType === "physical_sim" ? Boolean(order.shippedAt) : order.provisioningStatus === "provisioned";
  const token = delivered && canReview(order) ? reviewToken(order.id) : null;
  const reviewed = token ? Boolean(await getReviewForOrder(order.id).catch(() => true)) : false;
  if (reviewed) return null;

  return (
    <section className="mt-8 rounded-2xl border border-line bg-white p-5 text-sm">
      <p className="flex items-center gap-2 font-semibold text-ink">
        <Star className="size-4 text-orange" aria-hidden />
        {t("reviewTitle")}
      </p>
      <p className="mt-1 text-muted">{token ? t("reviewText") : t("reviewLater")}</p>
      {token && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={`/review/${token}`} className="rounded-full bg-ink px-4 py-2 font-semibold text-white hover:opacity-90">
            {t("reviewSite")}
          </Link>
          <a href={googleReviewUrl()} target="_blank" rel="noopener noreferrer" className="rounded-full border border-ink/20 px-4 py-2 font-semibold text-ink hover:bg-ink/5">
            {t("reviewGoogle")}
          </a>
        </div>
      )}
    </section>
  );
}
