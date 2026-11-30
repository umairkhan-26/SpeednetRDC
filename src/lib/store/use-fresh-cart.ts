"use client";

import { useEffect } from "react";
import { useCartStore } from "./cart-store";

/** On the cart and checkout pages: bring saved plans up to date (prices, plans no longer sold). */
export function useFreshCart(enabled = true) {
  const ids = useCartStore((s) => s.items.map((i) => i.plan.id).join(","));
  const refresh = useCartStore((s) => s.refresh);

  useEffect(() => {
    if (!enabled || !ids) return;
    let cancelled = false;
    fetch(`/api/cart/plans?ids=${encodeURIComponent(ids)}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((body) => {
        // A failed or empty answer keeps the cart: the checkout checks every plan again.
        if (!cancelled && Array.isArray(body?.plans)) refresh(body.plans);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [enabled, ids, refresh]);
}
