import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { sendEmail } from "@/lib/email/send";
import { referralOrderedEmail } from "@/lib/email/templates";
import { SITE_URL } from "@/lib/site";
import { claimReferralNotice, isRewardsEnabled } from "./repository";
import { REFERRER_COINS } from "./rules";

/** Tells the inviter their friend ordered. Once per invite; never throws. */
export async function sendReferralNotice(orderId: number): Promise<void> {
  try {
    if (!isRewardsEnabled()) return;
    const referrer = await claimReferralNotice(orderId);
    if (!referrer) return;
    const locale = hasLocale(routing.locales, referrer.locale) ? referrer.locale : routing.defaultLocale;
    const content = referralOrderedEmail({ locale, coins: REFERRER_COINS, accountUrl: `${SITE_URL}/${locale}/account` });
    const result = await sendEmail({ to: referrer.email, ...content });
    if (!result.ok) console.error(`[rewards] Order ${orderId}: couldn't email the inviter: ${result.error}`);
  } catch (error) {
    console.error(`[rewards] Order ${orderId}: invite notice failed:`, error);
  }
}
