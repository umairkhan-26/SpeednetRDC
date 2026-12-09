import { clsx } from "clsx";

const badge = "inline-flex h-7 min-w-11 items-center justify-center rounded-md border border-line bg-white px-1.5";

export function VisaBadge() {
  return (
    <span className={badge} role="img" aria-label="Visa">
      <svg viewBox="0 0 44 16" className="h-3 w-8" aria-hidden>
        <text x="22" y="13" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="900" fontStyle="italic" fontSize="15" fill="#1A1F71">
          VISA
        </text>
      </svg>
    </span>
  );
}

export function MastercardBadge() {
  return (
    <span className={badge} role="img" aria-label="Mastercard">
      <svg viewBox="0 0 32 20" className="h-4 w-7" aria-hidden>
        <circle cx="11" cy="10" r="8" fill="#EB001B" />
        <circle cx="21" cy="10" r="8" fill="#F79E1B" fillOpacity="0.92" />
      </svg>
    </span>
  );
}

/** Wallet names as plain text badges (no third-party logos). */
function WalletBadge({ label }: { label: string }) {
  return <span className={clsx(badge, "text-[11px] font-semibold text-ink")}>{label}</span>;
}

/** The payment methods the Stripe checkout takes: cards, and wallets on supported devices. */
export default function PaymentBadges({ className, wallets = true }: { className?: string; wallets?: boolean }) {
  return (
    <span className={clsx("inline-flex flex-wrap items-center gap-2", className)}>
      <VisaBadge />
      <MastercardBadge />
      {wallets && <WalletBadge label="Apple Pay" />}
      {wallets && <WalletBadge label="Google Pay" />}
    </span>
  );
}
