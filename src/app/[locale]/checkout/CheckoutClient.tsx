"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCheckoutStore } from "@/lib/store/checkout-store";
import OrderSummarySidebar from "@/components/checkout/OrderSummarySidebar";
import PlanSection from "@/components/checkout/PlanSection";
import DetailsSection from "@/components/checkout/DetailsSection";
import PaymentSection from "@/components/checkout/PaymentSection";
import CartSection from "@/components/checkout/CartSection";
import CartSummarySidebar from "@/components/checkout/CartSummarySidebar";
import PromoCodeField, { type AppliedPromo } from "@/components/checkout/PromoCodeField";
import OffersSignup from "@/components/offers/OffersSignup";
import { calculateCartTotals } from "@/lib/pricing";
import RewardsBox from "@/components/rewards/RewardsBox";
import { useCheckoutRewards } from "@/components/rewards/use-checkout-rewards";
import { spendableCoins } from "@/lib/rewards/rules";
import { useCartReady, useCartStore } from "@/lib/store/cart-store";
import { useFreshCart } from "@/lib/store/use-fresh-cart";
import { countEsims } from "@/lib/cart";
import { CART_CHECKOUT_KEY } from "@/lib/store/cart-checkout-flag";
import { LinkButton } from "@/components/ui/Button";
import { ESIM_CHECKOUT_PAUSED_ERROR } from "@/lib/checkout/availability";
import { submitOrder } from "@/lib/api/checkout";
import type { CheckoutCustomer } from "@/lib/customer/checkout-customer";
import { legalPagesLive } from "@/lib/legal";
import { hasConsent } from "@/lib/consent";
import { readMetaBrowserIds, trackMeta } from "@/lib/meta/pixel";
import { trackBeginCheckout } from "@/lib/tracking/events";
import { isValidEmail, isValidFullName, isValidPhone } from "@/lib/validation";
import type { Plan } from "@/lib/types";
import type { SocialProvider } from "@/lib/customer/social/providers";

// The checkout API's messages (English) mapped to translations; anything
// unrecognised shows the generic "couldn't start checkout" message.
const API_ERRORS: Record<string, string> = {
  [ESIM_CHECKOUT_PAUSED_ERROR]: "errorPaused",
  "Enter a valid name, email address and phone number": "errorDetails",
  "Unknown plan": "errorPlan",
  "Please tick the box to confirm immediate delivery of your eSIM.": "errorConsent",
  "Adding a plan to an existing SIM isn't available yet.": "errorTopUpUnavailable",
  "Too many attempts. Please try again later.": "errorTooMany",
  "We couldn't find that SIM. Check the number printed on your SIM card.": "errorSimNotFound",
  "Your cart can't be paid as it is.": "errorCart",
  "A plan in your cart is no longer available.": "errorCartPlan",
  "Not enough eSIMs in stock for this quantity.": "errorStock",
  "That promo code can't be used.": "errorPromo",
};

const CARD = "rounded-2xl border border-line bg-white p-5 sm:p-7 lg:col-start-1";

/** The whole checkout on one page: plan, details, order summary and payment. */
export default function CheckoutClient({
  customer,
  providers,
  resume,
  failedProvider,
  fromCart,
}: {
  customer: CheckoutCustomer | null;
  /** The "Continue with …" buttons that are switched on. */
  providers: SocialProvider[];
  /** Back from Google or Apple: the plan the visitor was buying (the page was reloaded, so the store is empty). */
  resume: { plan: Plan; topUp: boolean } | null;
  failedProvider: string | null;
  /** Paying for the cart rather than the one plan chosen with the buy button. */
  fromCart: boolean;
}) {
  const t = useTranslations("checkout");
  const locale = useLocale();
  const { plan, fullName: typedName, email: typedEmail, mode, topUpIccid, setAccountDetails, phone, setPhone } = useCheckoutStore();
  const [editingAccount, setEditingAccount] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [withdrawalConsent, setWithdrawalConsent] = useState(false);
  const [noReminders, setNoReminders] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [promo, setPromo] = useState<AppliedPromo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const startCheckout = useCheckoutStore((s) => s.startCheckout);
  const cartItems = useCartStore((s) => s.items);
  const cartReady = useCartReady();
  useFreshCart(fromCart);

  useEffect(() => {
    if (!useCheckoutStore.getState().plan && resume) startCheckout(resume.plan, resume.topUp ? "topup" : "new");
  }, [resume, startCheckout]);

  // Coins and the friend discount (the server decides again when paying).
  const rewards = useCheckoutRewards(
    (fromCart ? cartItems : plan ? [{ plan, quantity: 1 }] : []).map((i) => ({ planId: i.plan.id, quantity: i.quantity })),
    (editingAccount ? null : customer?.email) ?? typedEmail
  );

  // The cart, or the plan on its way into the store: don't flash "nothing chosen".
  if (fromCart ? !cartReady : !plan && resume) return <div className="container-page py-24" aria-busy="true" />;

  // What is being paid for.
  const items = fromCart ? cartItems : plan ? [{ plan, quantity: 1 }] : [];

  if (items.length === 0) {
    return (
      <div className="container-page flex flex-col items-center gap-4 py-24 text-center">
        <h1 className="text-3xl font-light tracking-tight text-ink">{t("noPlanTitle")}</h1>
        <p className="max-w-sm text-muted">{t("noPlanText")}</p>
        <LinkButton href="/esim-store">{t("browsePlans")}</LinkButton>
      </div>
    );
  }

  const percentOff = promo?.percent ?? (rewards.friend?.status === "ok" ? rewards.friend.percent : undefined);
  const totals = calculateCartTotals(items, percentOff);
  const spend = rewards.signedIn ? spendableCoins(rewards.coins, Math.round(totals.total * 100)) : 0;
  const coins = rewards.useCoins ? spend : 0;
  const toPay = (Math.round(totals.total * 100) - coins) / 100;
  const count = countEsims(items);
  const isTopUp = !fromCart && mode === "topup";
  const account = editingAccount ? null : customer;
  const fullName = account?.fullName ?? typedName;
  const email = account?.email ?? typedEmail;

  function editAccount() {
    setAccountDetails(fullName, email);
    setEditingAccount(true);
  }

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0 || submitting || (legalPagesLive() && !withdrawalConsent)) return;
    setError(null);
    setShowErrors(true);

    // Point at the first thing still missing, top of the page first.
    if (isTopUp && !topUpIccid) {
      document.getElementById("checkout-plan")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const invalid = !isValidFullName(fullName) ? "checkout-name" : !isValidEmail(email) ? "checkout-email" : !isValidPhone(phone) ? "checkout-phone" : null;
    if (invalid) {
      document.getElementById(invalid)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const [first] = items;
      trackMeta("InitiateCheckout", { content_ids: items.map((i) => i.plan.id), content_type: "product", num_items: count, value: totals.total, currency: "EUR" });
      trackBeginCheckout({ contentId: first.plan.id, contentName: count > 1 ? `${count} eSIMs` : first.plan.name, value: totals.total, currency: "EUR" });
      const meta = hasConsent("meta") ? { consent: true as const, ...readMetaBrowserIds() } : undefined;
      const what = fromCart ? { items: items.map((i) => ({ planId: i.plan.id, quantity: i.quantity })) } : { plan: first.plan, topUpIccid: isTopUp ? topUpIccid : null };
      const session = await submitOrder({ ...what, fullName, email, phone, locale, withdrawalConsent, noReminders, meta, promoCode: promo?.code, referralCode: rewards.referralCode, useCoins: coins > 0 });
      // So the payment-success page knows to empty the cart.
      try {
        if (fromCart) sessionStorage.setItem(CART_CHECKOUT_KEY, "1");
        else sessionStorage.removeItem(CART_CHECKOUT_KEY);
      } catch {
        // Without storage the cart simply stays.
      }
      window.location.href = session.url;
    } catch (err) {
      setSubmitting(false);
      if (err instanceof Error && API_ERRORS[err.message] === "errorPromo") setPromo(null);
      setError(t(`paymentStep.${API_ERRORS[err instanceof Error ? err.message : ""] ?? "errorGeneric"}`));
    }
  }

  return (
    <div className="container-page py-8 sm:py-10">
      <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">{t("title")}</h1>

      {/* On phones the order summary sits just above payment; on wide screens it stays beside all three parts. */}
      <form noValidate onSubmit={handlePay} className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:grid-rows-[auto_auto_1fr] lg:gap-x-8">
        <section id="checkout-plan" className={`${CARD} scroll-mt-24 lg:row-start-1`}>
          {fromCart ? (
            <CartSection items={items} />
          ) : (
            <PlanSection plan={items[0].plan} simError={showErrors && isTopUp && !topUpIccid ? t("paymentStep.errorChooseSim") : null} />
          )}
        </section>

        <section className={`${CARD} lg:row-start-2`}>
          <DetailsSection
            account={account}
            onEditAccount={editAccount}
            fullName={fullName}
            email={email}
            onChange={setAccountDetails}
            phone={phone}
            onPhoneChange={setPhone}
            noReminders={noReminders}
            onNoRemindersChange={setNoReminders}
            showErrors={showErrors}
            signIn={customer ? null : { providers, checkout: { planId: fromCart ? "" : items[0].plan.id, topUp: isTopUp, cart: fromCart }, failedProvider }}
          />
          <OffersSignup planIds={items.map((i) => i.plan.id)} defaultEmail={email} className="mt-4" />
        </section>

        {fromCart ? (
          <CartSummarySidebar items={items} percentOff={percentOff} coins={coins} className="lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:self-start" />
        ) : (
          <OrderSummarySidebar plan={items[0].plan} percentOff={percentOff} coins={coins} className="lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:self-start" />
        )}

        <section className={`${CARD} lg:row-start-3 lg:self-start`}>
          <PaymentSection
            promoField={
              <>
                <PromoCodeField promo={promo} items={items.map((i) => ({ planId: i.plan.id, quantity: i.quantity }))} onChange={setPromo} />
                <RewardsBox rewards={rewards} spend={spend} useCoins={rewards.useCoins} onUseCoins={rewards.setUseCoins} hasPromo={promo !== null} />
              </>
            }
            total={toPay}
            isTopUp={isTopUp}
            several={count > 1}
            withdrawalConsent={withdrawalConsent}
            onConsentChange={setWithdrawalConsent}
            submitting={submitting}
            error={error}
          />
        </section>
      </form>

      <p className="mt-8 text-center text-xs text-muted">
        {t("trouble")}{" "}
        <Link href="/help" className="font-semibold text-orange hover:underline">
          {t("getHelp")}
        </Link>
      </p>
    </div>
  );
}
