"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { countEsims, MAX_CART_ESIMS } from "../cart";
import type { Plan } from "../types";

export interface CartItem {
  plan: Plan;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  /** Adds one of this plan; false when the cart is already full. */
  add: (plan: Plan) => boolean;
  setQuantity: (planId: string, quantity: number) => void;
  remove: (planId: string) => void;
  /** Replaces the saved plans with today's; plans no longer sold drop out. */
  refresh: (plans: Plan[]) => void;
  clear: () => void;
}

// Kept in the visitor's own browser (see the Privacy Policy's "snrdc_cart"),
// so the cart is still there after closing the page. No personal data.
export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (plan) => {
        const { items } = get();
        if (countEsims(items) >= MAX_CART_ESIMS) return false;
        set({
          items: items.some((i) => i.plan.id === plan.id)
            ? items.map((i) => (i.plan.id === plan.id ? { plan, quantity: i.quantity + 1 } : i))
            : [...items, { plan, quantity: 1 }],
        });
        return true;
      },
      setQuantity: (planId, quantity) =>
        set(({ items }) => {
          const others = countEsims(items.filter((i) => i.plan.id !== planId));
          const wanted = Math.min(Math.max(1, Math.round(quantity)), MAX_CART_ESIMS - others);
          return { items: items.map((i) => (i.plan.id === planId ? { ...i, quantity: wanted } : i)) };
        }),
      remove: (planId) => set(({ items }) => ({ items: items.filter((i) => i.plan.id !== planId) })),
      refresh: (plans) =>
        set(({ items }) => ({
          items: items.flatMap((i) => {
            const plan = plans.find((p) => p.id === i.plan.id);
            return plan ? [{ plan, quantity: i.quantity }] : [];
          }),
        })),
      clear: () => set({ items: [] }),
    }),
    { name: "snrdc_cart", version: 1, partialize: ({ items }) => ({ items }) },
  ),
);

const noSubscription = () => () => {};

/** False while the page is drawn on the server, which can't see the cart; true in the browser. */
export const useCartReady = () => useSyncExternalStore(noSubscription, () => true, () => false);
