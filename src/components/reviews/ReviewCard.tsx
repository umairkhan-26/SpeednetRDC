import { BadgeCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { getPlanForOrder } from "@/data/plans";
import { getNames } from "@/i18n/get-names";
import { formatTag } from "@/i18n/routing";
import type { PublicReview } from "@/lib/reviews/repository";
import Stars from "./Stars";

/** One published review: stars, the customer's own words, their chosen name, what they bought and any reply. */
export default async function ReviewCard({ review, locale }: { review: PublicReview; locale: string }) {
  const t = await getTranslations({ locale, namespace: "reviews" });
  const names = await getNames(locale);
  const plan = review.planId ? getPlanForOrder(review.planId) : undefined;
  const bought = review.productType === "physical_sim" ? t("simCard") : plan ? names.planArea(plan) : review.countryName;
  const month = new Date(review.createdAt).toLocaleDateString(formatTag(locale), { month: "long", year: "numeric" });

  return (
    <article className="flex h-full flex-col gap-3 rounded-2xl border border-line bg-white p-5">
      <Stars rating={review.rating} label={t("stars", { rating: review.rating })} />
      {/* The customer's words stay in the language they wrote them in. */}
      <p dir="auto" className="whitespace-pre-line break-words text-sm leading-relaxed text-ink">
        {review.comment}
      </p>
      {review.reply && (
        <div className="rounded-xl bg-cream p-3 text-sm">
          <p className="text-xs font-semibold text-ink">{t("reply")}</p>
          <p dir="auto" className="mt-1 whitespace-pre-line break-words text-muted">
            {review.reply}
          </p>
        </div>
      )}
      <div className="mt-auto space-y-1 border-t border-line pt-3">
        <p dir="auto" className="text-sm font-semibold text-ink">
          {review.displayName}
        </p>
        <p className="text-xs text-muted">
          {bought} · {month}
        </p>
        <p className="flex items-center gap-1 text-xs text-emerald-700">
          <BadgeCheck aria-hidden className="size-3.5" />
          {t("verified")}
        </p>
      </div>
    </article>
  );
}
