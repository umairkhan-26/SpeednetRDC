import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getSubscriberEmail } from "@/lib/offers/repository";
import { readOfferToken } from "@/lib/offers/tokens";
import OfferButton from "./OfferButton";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return { title: `${t("offers")} — SpeedNetRDC`, robots: { index: false, follow: false }, referrer: "no-referrer" };
}

// Acting takes a press of the button, so a mail scanner changes nothing.
export default async function OfferLinkPage({ params }: { params: Promise<{ token: string; locale: string }> }) {
  const { token, locale } = await params;
  const link = readOfferToken(token);
  const email = link ? await getSubscriberEmail(link.id) : null;
  if (!link || !email) notFound();
  const t = await getTranslations({ locale, namespace: `offers.${link.action}` });

  return (
    <div className="container-page max-w-xl py-16">
      <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">{t("title")}</h1>
      <OfferButton token={token} question={t("text", { email })} button={t("button")} done={t("done")} error={t("error")} />
    </div>
  );
}
