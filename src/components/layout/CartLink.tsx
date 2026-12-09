"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Check, ShoppingBag } from "lucide-react";
import { clsx } from "clsx";
import { Link } from "@/i18n/navigation";
import { countEsims } from "@/lib/cart";
import { useCartReady, useCartStore } from "@/lib/store/cart-store";

/**
 * The header's cart button. With `always` it shows even when empty (desktop header);
 * otherwise only once something is in the cart. When an eSIM is added anywhere on the
 * page, a small card drops from it for a few seconds with "View cart" and "Checkout".
 */
export default function CartLink({ className = "", always = false }: { className?: string; always?: boolean }) {
  const t = useTranslations("cart");
  const ready = useCartReady();
  const count = useCartStore((s) => countEsims(s.items));
  const last = useCartStore((s) => s.items[s.items.length - 1]);
  const previous = useRef<number | null>(null);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (previous.current !== null && count > previous.current) setToast(true);
    previous.current = count;
  }, [count, ready]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(false), 4500);
    return () => clearTimeout(id);
  }, [toast]);

  if (!ready || (count === 0 && !always)) return null;

  return (
    <div className="relative">
      <Link
        href="/cart"
        aria-label={`${t("title")} (${t("count", { count })})`}
        className={clsx(
          "relative flex shrink-0 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5",
          className || "size-10",
          toast && "motion-safe:animate-[cart-pop_0.5s_ease-out]",
        )}
      >
        <ShoppingBag className="size-[22px]" strokeWidth={1.8} aria-hidden />
        {count > 0 && (
          <span className="absolute -end-0.5 -top-0.5 flex min-w-5 items-center justify-center rounded-full bg-orange px-1 text-[11px] font-bold leading-5 text-white ring-2 ring-page">
            {count}
          </span>
        )}
      </Link>

      {toast && last && (
        <div role="status" className="absolute end-0 top-full z-50 mt-3 w-72 rounded-2xl bg-white p-4 shadow-[0_24px_60px_-20px_rgba(10,10,10,0.45)] ring-1 ring-ink/5">
          <p className="flex items-center gap-2 text-sm font-semibold text-ink">
            <span className="flex size-6 items-center justify-center rounded-full bg-[#16a34a] text-white">
              <Check className="size-3.5" strokeWidth={3} />
            </span>
            {t("added")}
          </p>
          <p className="mt-2 truncate text-sm text-ink/60">{last.plan.name}</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link href="/cart" onClick={() => setToast(false)} className="rounded-full border border-ink/15 py-2.5 text-center text-sm font-semibold text-ink hover:bg-ink/5">
              {t("view")}
            </Link>
            <Link href="/checkout?cart=1" onClick={() => setToast(false)} className="rounded-full bg-orange py-2.5 text-center text-sm font-semibold text-white hover:bg-orange-soft">
              {t("checkout")}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
