import { clsx } from "clsx";
import { BRAND_COLORS, BrandMark, GoogleG, MastercardMark } from "./BrandLogos";

const badge = "inline-flex h-9 items-center justify-center rounded-lg border border-ink/10 bg-white px-2.5";

export function VisaBadge() {
  return (
    <span className={clsx(badge, "w-14")} role="img" aria-label="Visa">
      <BrandMark name="visa" color={BRAND_COLORS.visa} className="h-9 w-11" />
    </span>
  );
}

export function MastercardBadge() {
  return (
    <span className={clsx(badge, "w-14")} role="img" aria-label="Mastercard">
      <MastercardMark className="h-6 w-9" />
    </span>
  );
}

export function ApplePayBadge() {
  return (
    <span className={clsx(badge, "w-16")} role="img" aria-label="Apple Pay">
      <BrandMark name="applePay" color="#000" className="h-9 w-12" />
    </span>
  );
}

export function GooglePayBadge() {
  return (
    <span className={clsx(badge, "w-[4.5rem] gap-1")} role="img" aria-label="Google Pay">
      <GoogleG className="size-[18px]" />
      <span aria-hidden className="text-[15px] font-medium tracking-tight text-[#5F6368]" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
        Pay
      </span>
    </span>
  );
}

/** The payment methods the Stripe checkout takes: cards, and wallets on supported devices. */
export default function PaymentBadges({ className, wallets = true }: { className?: string; wallets?: boolean }) {
  return (
    <span className={clsx("inline-flex flex-wrap items-center gap-2", className)}>
      <VisaBadge />
      <MastercardBadge />
      {wallets && <ApplePayBadge />}
      {wallets && <GooglePayBadge />}
    </span>
  );
}
