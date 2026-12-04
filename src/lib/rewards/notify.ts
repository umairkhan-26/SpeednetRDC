import { sendEmail } from "@/lib/email/send";
import { referralOrderedEmail } from "@/lib/email/templates";
import { SITE_URL } from "@/lib/site";
import { claimReferralNotice, isRewardsEnabled } from "./repository";
import { MATURE_DAYS, REFERRER_COINS } from "./rules";

/** Tells the inviter their friend ordered. Once per invite; never throws. */
export async function sendReferralNotice(orderId: number): Promise<void> {
  try {
    if (!isRewardsEnabled()) return;
    const referrer = await claimReferralNotice(orderId);
    if (!referrer) return;
    const content = referralOrderedEmail({ coins: REFERRER_COINS, days: MATURE_DAYS, accountUrl: `${SITE_URL}/en/account` });
    const result = await sendEmail({ to: referrer, ...content });
    if (!result.ok) console.error(`[rewards] Order ${orderId}: couldn't email the inviter: ${result.error}`);
  } catch (error) {
    console.error(`[rewards] Order ${orderId}: invite notice failed:`, error);
  }
}
