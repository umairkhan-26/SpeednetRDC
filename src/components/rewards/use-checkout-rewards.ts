"use client";

import { useEffect, useState } from "react";
import { storedReferralCode } from "./referral-storage";

export interface CheckoutRewards {
  enabled: boolean;
  signedIn: boolean;
  coins: number;
  friend: { status: "ok" | "customer" | "order"; percent?: number } | null;
}

const OFF: CheckoutRewards = { enabled: false, signedIn: false, coins: 0, friend: null };

/** What rewards do to this checkout, asked again as the order or the email changes. */
export function useCheckoutRewards(items: { planId: string; quantity: number }[], email: string) {
  const [data, setData] = useState<CheckoutRewards>(OFF);
  const [referralCode, setReferralCode] = useState<string | null>(null);
  // Ticked from the start: the coins come off unless the buyer unticks them.
  const [useCoins, setUseCoins] = useState(true);
  const request = JSON.stringify({ items, email });

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      const code = storedReferralCode();
      try {
        const response = await fetch("/api/checkout/rewards", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...JSON.parse(request), referralCode: code }),
        });
        const body = await response.json();
        if (cancelled) return;
        setReferralCode(code);
        setData(body?.enabled ? body : OFF);
      } catch {
        if (!cancelled) setData(OFF);
      }
    }, 500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [request]);

  return { ...data, referralCode, useCoins, setUseCoins };
}
