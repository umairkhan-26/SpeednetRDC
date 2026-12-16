"use client";

import { useTranslations } from "next-intl";
import { UserCheck } from "lucide-react";
import { isValidEmail, isValidFullName, isValidPhone } from "@/lib/validation";
import type { CheckoutCustomer } from "@/lib/customer/checkout-customer";
import SectionHeading from "./SectionHeading";
import SocialSignInButtons from "@/components/auth/SocialSignInButtons";
import type { SocialProvider } from "@/lib/customer/social/providers";

const INPUT = "w-full scroll-mt-28 rounded-lg border border-line px-4 py-3 text-base outline-none focus:border-orange sm:text-sm";

export default function DetailsSection({
  account,
  onEditAccount,
  fullName,
  email,
  onChange,
  phone,
  onPhoneChange,
  noReminders,
  onNoRemindersChange,
  showErrors,
  signIn,
}: {
  /** The signed-in customer, unless they chose to type other details. */
  account: CheckoutCustomer | null;
  onEditAccount: () => void;
  fullName: string;
  email: string;
  onChange: (fullName: string, email: string) => void;
  phone: string;
  onPhoneChange: (phone: string) => void;
  noReminders: boolean;
  onNoRemindersChange: (noReminders: boolean) => void;
  /** True once pay was pressed. */
  showErrors: boolean;
  /** "Continue with Google" above the fields, for visitors who aren't signed in. */
  signIn: { providers: SocialProvider[]; checkout: { planId: string; topUp: boolean; cart?: boolean }; failedProvider: string | null } | null;
}) {
  const t = useTranslations("checkout.accountStep");
  const social = useTranslations("auth.social");
  // Signed in: only ask for what we don't know already.
  const askName = !account?.fullName;
  const askEmail = !account;

  return (
    <div className="space-y-5">
      <SectionHeading number={2} title={t("title")} subtitle={t("subtitle")} />

      {account && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-cream p-4">
          <div className="flex min-w-0 items-start gap-3">
            <UserCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden />
            <div className="min-w-0">
              <p className="text-xs text-muted">{t("signedIn")}</p>
              {account.fullName && <p className="break-words font-semibold text-ink">{account.fullName}</p>}
              <p className="break-all text-sm text-ink">
                <bdi dir="ltr">{account.email}</bdi>
              </p>
            </div>
          </div>
          <button type="button" onClick={onEditAccount} className="text-sm font-semibold text-orange hover:underline">
            {t("change")}
          </button>
        </div>
      )}

      {signIn && signIn.providers.length > 0 && (
        <div>
          {signIn.failedProvider && (
            <p role="alert" className="mb-3 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
              {social("failedCheckout", { provider: signIn.failedProvider })}
            </p>
          )}
          <div className="max-w-sm">
            <SocialSignInButtons providers={signIn.providers} checkout={signIn.checkout} />
          </div>
          <div className="mt-5 flex items-center gap-3 text-xs font-semibold text-muted">
            <span className="h-px flex-1 bg-line" />
            {social("or")}
            <span className="h-px flex-1 bg-line" />
          </div>
        </div>
      )}

      {(askName || askEmail) && (
        <div className={askName && askEmail ? "grid gap-4 sm:grid-cols-2" : "grid gap-4"}>
          {askName && (
            <div>
              <label htmlFor="checkout-name" className="mb-1.5 block text-sm font-medium text-ink">
                {t("fullName")}
              </label>
              <input
                id="checkout-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => onChange(e.target.value, email)}
                placeholder={t("namePlaceholder")}
                aria-invalid={showErrors && !isValidFullName(fullName)}
                aria-describedby={showErrors && !isValidFullName(fullName) ? "checkout-name-error" : undefined}
                className={INPUT}
              />
              {showErrors && !isValidFullName(fullName) && (
                <p id="checkout-name-error" className="mt-1 text-xs text-red-600">
                  {t("nameError")}
                </p>
              )}
            </div>
          )}

          {askEmail && (
            <div>
              <label htmlFor="checkout-email" className="mb-1.5 block text-sm font-medium text-ink">
                {t("email")}
              </label>
              <input
                id="checkout-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => onChange(fullName, e.target.value)}
                placeholder={t("emailPlaceholder")}
                aria-invalid={showErrors && !isValidEmail(email)}
                aria-describedby={showErrors && !isValidEmail(email) ? "checkout-email-error" : undefined}
                className={INPUT}
              />
              {showErrors && !isValidEmail(email) && (
                <p id="checkout-email-error" className="mt-1 text-xs text-red-600">
                  {t("emailError")}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Asked from everyone: accounts have no phone number. */}
      <div className="sm:max-w-sm">
        <label htmlFor="checkout-phone" className="mb-1.5 block text-sm font-medium text-ink">
          {t("phone")}
        </label>
        <input
          id="checkout-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          value={phone}
          onChange={(e) => onPhoneChange(e.target.value)}
          placeholder={t("phonePlaceholder")}
          aria-invalid={showErrors && !isValidPhone(phone)}
          aria-describedby={showErrors && !isValidPhone(phone) ? "checkout-phone-error" : undefined}
          className={INPUT}
        />
        {showErrors && !isValidPhone(phone) && (
          <p id="checkout-phone-error" className="mt-1 text-xs text-red-600">
            {t("phoneError")}
          </p>
        )}
      </div>

      {/* Says what happens to the address before it is used, and lets them say no. */}
      <label className="flex items-start gap-2.5 text-xs text-muted">
        <input type="checkbox" checked={noReminders} onChange={(e) => onNoRemindersChange(e.target.checked)} className="mt-0.5 size-4 shrink-0 accent-orange" />
        <span>{t("noReminders")}</span>
      </label>
    </div>
  );
}
