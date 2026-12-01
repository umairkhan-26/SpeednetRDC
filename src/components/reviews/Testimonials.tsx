import { Suspense } from "react";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { formatTag } from "@/i18n/routing";
import { listPublishedReviews, summarize } from "@/lib/reviews/repository";
import ReviewCard from "./ReviewCard";
import Stars from "./Stars";

const SHOWN = 6;

interface Props {
  locale: string;
  /** Only reviews of orders for these plans (a country or plan page). All reviews when left out. */
  planIds?: string[];
}

/**
 * Published customer reviews with their average. Renders nothing at all while
 * there are none: no placeholder or example reviews, ever. It loads after the
 * rest of the page, so a slow database never delays it.
 */
export default function Testimonials(props: Props) {
  return (
    <Suspense fallback={null}>
      <TestimonialsContent {...props} />
    </Suspense>
  );
}

async function TestimonialsContent({ locale, planIds }: Props) {
  await connection();
  const all = await listPublishedReviews();
  const wanted = planIds ? new Set(planIds) : null;
  const reviews = wanted ? all.filter((r) => r.planId && wanted.has(r.planId)) : all;
  if (reviews.length === 0) return null;
  const t = await getTranslations({ locale, namespace: "reviews" });

  return (
    <section className="container-page py-14">
      <h2 className="text-2xl font-bold text-ink sm:text-3xl">{planIds ? t("title") : t("homeTitle")}</h2>
      <RatingSummary locale={locale} reviews={reviews} />
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.slice(0, SHOWN).map((review) => (
          <ReviewCard key={review.id} review={review} locale={locale} />
        ))}
      </div>
      <p className="mt-6">
        <Link locale={locale} href="/reviews" className="text-sm font-semibold text-orange hover:underline">
          {t("seeAll")} <span aria-hidden className="inline-block rtl:-scale-x-100">→</span>
        </Link>
      </p>
    </section>
  );
}

/** "4.6 out of 5 · 12 reviews", counting every review passed in. */
export async function RatingSummary({ locale, reviews }: { locale: string; reviews: { rating: number }[] }) {
  const t = await getTranslations({ locale, namespace: "reviews" });
  const { count, average } = summarize(reviews);
  const shown = new Intl.NumberFormat(formatTag(locale), { maximumFractionDigits: 1 }).format(average);
  return (
    <p className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted">
      <Stars rating={average} label={t("stars", { rating: shown })} className="size-5" />
      <span>{t("summary", { average: shown, count })}</span>
    </p>
  );
}
