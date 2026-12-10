import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getPlanForOrder } from "@/data/plans";
import { getNames } from "@/i18n/get-names";
import { getOrderById } from "@/lib/checkout/orders-repository";
import { canReview } from "@/lib/reviews/eligibility";
import { googleReviewUrl } from "@/lib/reviews/google";
import { getReviewForOrder } from "@/lib/reviews/repository";
import { MAX_NAME } from "@/lib/reviews/rules";
import { orderIdFromReviewToken } from "@/lib/reviews/tokens";
import { legalPagesLive } from "@/lib/legal";
import ReviewForm from "./ReviewForm";

// A private link: whoever has it can write the order's one review.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return { title: `${t("review")} — SpeedNetRDC`, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

export default async function WriteReviewPage({ params }: { params: Promise<{ token: string; locale: string }> }) {
  const { token, locale } = await params;
  const orderId = orderIdFromReviewToken(token);
  const order = orderId === null ? null : await getOrderById(orderId);
  if (!order || !canReview(order)) notFound();

  const t = await getTranslations({ locale, namespace: "reviews" });
  const names = await getNames(locale);
  const plan = order.planId ? getPlanForOrder(order.planId) : undefined;
  const planName = order.productType === "physical_sim" ? t("simCard") : plan ? names.planName(plan) : order.planName;
  const existing = await getReviewForOrder(order.id);

  return (
    <div className="container-page max-w-xl py-12">
      <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">{t("form.title")}</h1>
      <p className="mt-2 text-sm text-muted">{t("form.intro", { id: order.id, plan: planName })}</p>
      <ReviewForm
        token={decodeURIComponent(token)}
        already={Boolean(existing)}
        defaultName={order.customerName.trim().split(/\s+/)[0]?.slice(0, MAX_NAME) ?? ""}
        googleUrl={googleReviewUrl()}
        showPrivacy={legalPagesLive()}
      />
    </div>
  );
}
