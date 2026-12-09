"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Check, ShoppingCart } from "lucide-react";
import { clsx } from "clsx";
import type { Plan } from "@/lib/types";
import { useCartStore } from "@/lib/store/cart-store";
import { countCartAdd } from "@/components/offers/count-cart-add";
import { MAX_CART_ESIMS } from "@/lib/cart";
import { trackMeta } from "@/lib/meta/pixel";

/**
 * Adds one plan to the cart from anywhere (homepage cards, pricing rows), with the
 * same tracking as the plan page's button. "icon" is a round button, "full" a pill.
 */
export default function AddToCartButton({ plan, variant = "full", className }: { plan: Plan; variant?: "icon" | "full"; className?: string }) {
  const t = useTranslations("cart");
  const add = useCartStore((s) => s.add);
  const [state, setState] = useState<"idle" | "added" | "full">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const id = setTimeout(() => setState("idle"), 2200);
    return () => clearTimeout(id);
  }, [state]);

  function onClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const ok = add(plan);
    if (ok) {
      trackMeta("AddToCart", { content_ids: [plan.id], content_name: plan.name, content_type: "product", value: plan.price, currency: "EUR" });
      countCartAdd(plan.id);
    }
    setState(ok ? "added" : "full");
  }

  const label = state === "added" ? t("added") : state === "full" ? t("full", { max: MAX_CART_ESIMS }) : t("add");
  const Icon = state === "added" ? Check : ShoppingCart;

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        title={label}
        className={clsx(
          "relative flex size-10 shrink-0 items-center justify-center rounded-full transition-all active:scale-90",
          state === "added" ? "bg-[#16a34a] text-white" : "bg-ink text-white hover:bg-orange",
          className,
        )}
      >
        <Icon className="size-[18px]" strokeWidth={2.2} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-all active:scale-95",
        state === "added" ? "bg-[#16a34a] text-white" : "bg-ink text-white hover:bg-orange",
        className,
      )}
    >
      <Icon className="size-4" strokeWidth={2.2} />
      <span aria-live="polite">{state === "added" ? t("added") : state === "full" ? t("full", { max: MAX_CART_ESIMS }) : t("add")}</span>
    </button>
  );
}
