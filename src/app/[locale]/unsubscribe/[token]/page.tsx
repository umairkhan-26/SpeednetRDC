import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { emailFromStopToken } from "@/lib/reviews/tokens";
import StopEmails from "./StopEmails";

export async function generateMetadata({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ list?: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const title =
    (await searchParams).list === "coins"
      ? (await getTranslations({ locale, namespace: "rewards.stop" }))("title")
      : (await getTranslations({ locale, namespace: "meta" }))("unsubscribe");
  return { title: `${title} — SpeedNetRDC`, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

// Stopping takes a press of the button, so a mail scanner that only opens the
// link changes nothing.
export default async function StopReviewEmailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string; locale: string }>;
  searchParams: Promise<{ list?: string }>;
}) {
  const { token, locale } = await params;
  const coins = (await searchParams).list === "coins";
  const email = emailFromStopToken(token);
  if (!email) notFound();
  const t = await getTranslations({ locale, namespace: coins ? "rewards.stop" : "reviews.stop" });

  return (
    <div className="container-page max-w-xl py-16">
      <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">{t("title")}</h1>
      <StopEmails token={decodeURIComponent(token)} question={t("text", { email })} done={t("done")} coins={coins} />
    </div>
  );
}
