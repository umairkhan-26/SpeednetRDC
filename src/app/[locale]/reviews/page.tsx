import type { Metadata } from "next";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import ReviewCard from "@/components/reviews/ReviewCard";
import { RatingSummary } from "@/components/reviews/Testimonials";
import { pageMetadata, pageUrls } from "@/i18n/metadata";
import { SUPPORT_EMAIL } from "@/lib/contact";
import { listPublishedReviews } from "@/lib/reviews/repository";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { ...(await pageMetadata(locale, "reviews")), ...(await pageUrls(locale, "/reviews", { key: "reviews" })) };
}

export default async function ReviewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  await connection();
  const reviews = await listPublishedReviews();
  const t = await getTranslations({ locale, namespace: "reviews" });

  return (
    <div className="container-page py-12">
      <h1 className="text-4xl font-light tracking-tight text-ink sm:text-5xl">{t("title")}</h1>
      <p className="mt-2 text-muted">{t("subtitle")}</p>
      {reviews.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-line bg-white px-5 py-12 text-center text-sm text-muted">{t("empty")}</p>
      ) : (
        <>
          <RatingSummary locale={locale} reviews={reviews} />
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} locale={locale} />
            ))}
          </div>
        </>
      )}

      {/* States what the code does (src/lib/reviews/rules.ts): keep the two in step. */}
      <section id="rules" className="mt-12 max-w-3xl scroll-mt-24">
        <h2 className="text-xl font-bold text-ink">{t("rulesTitle")}</h2>
        <ul className="mt-3 list-disc space-y-1.5 ps-6 text-sm leading-relaxed text-ink/80">
          <li>{t("rule1")}</li>
          <li>{t("rule2")}</li>
          <li>{t("rule3")}</li>
          <li>{t("rule4")}</li>
          <li>{t("rule5")}</li>
          <li>{t("rule6", { email: SUPPORT_EMAIL })}</li>
        </ul>
      </section>
    </div>
  );
}
