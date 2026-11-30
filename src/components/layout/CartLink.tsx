"use client";

import { useTranslations } from "next-intl";
import { ShoppingCart } from "lucide-react";
import { clsx } from "clsx";
import { Link } from "@/i18n/navigation";
import { countEsims } from "@/lib/cart";
import { useCartReady, useCartStore } from "@/lib/store/cart-store";

/** The header's cart button, shown once something is in the cart. */
export default function CartLink({ className = "" }: { className?: string }) {
  const t = useTranslations("cart");
  const ready = useCartReady();
  const count = useCartStore((s) => countEsims(s.items));
  if (!ready || count === 0) return null;

  return (
    <Link
      href="/cart"
      aria-label={`${t("title")} (${t("count", { count })})`}
      className={clsx("relative flex shrink-0 items-center justify-center rounded-full border border-line text-ink hover:bg-ink/5", className || "size-10")}
    >
      <ShoppingCart className="size-5" aria-hidden />
      <span className="absolute -end-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-orange px-1 text-[11px] font-bold leading-5 text-white">{count}</span>
    </Link>
  );
}
