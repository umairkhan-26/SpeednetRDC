import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { emailFromStopToken } from "@/lib/reviews/tokens";
import StopEmails from "./StopEmails";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return { title: `${t("unsubscribe")} — SpeedNetRDC`, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

// Stopping takes a press of the button, so a mail scanner that only opens the
// link changes nothing.
export default async function StopReviewEmailsPage({ params }: { params: Promise<{ token: string; locale: string }> }) {
  const { token, locale } = await params;
  const email = emailFromStopToken(token);
  if (!email) notFound();
  const t = await getTranslations({ locale, namespace: "reviews.stop" });

  return (
    <div className="container-page max-w-xl py-16">
      <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">{t("title")}</h1>
      <StopEmails token={decodeURIComponent(token)} question={t("text", { email })} />
    </div>
  );
}
