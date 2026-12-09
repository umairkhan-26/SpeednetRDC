import { Suspense } from "react";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { formatTag } from "@/i18n/routing";
import { Lock, MapPin, MessageCircle, QrCode } from "lucide-react";
import { listPublishedReviews, summarize } from "@/lib/reviews/repository";
import Stars from "@/components/reviews/Stars";

/** Average of the published reviews; nothing at all while there are none or the database is unreachable. */
async function Rating({ locale }: { locale: string }) {
  await connection();
  let reviews: { rating: number }[] = [];
  try {
    reviews = await listPublishedReviews();
  } catch {
    return null;
  }
  if (reviews.length === 0) return null;
  const t = await getTranslations({ locale, namespace: "reviews" });
  const { count, average } = summarize(reviews);
  const shown = new Intl.NumberFormat(formatTag(locale), { maximumFractionDigits: 1 }).format(average);
  return (
    <Link href="/reviews" className="flex items-center gap-2.5 text-sm text-ink hover:text-orange">
      <Stars rating={average} label={t("stars", { rating: shown })} className="size-4" />
      <span>{t("summary", { average: shown, count })}</span>
    </Link>
  );
}

/** Proof points right under the hero, Saily-style: only facts the site already stands behind. */
export default async function TrustStrip({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "homeRedesign" });
  const items = [
    { Icon: Lock, label: t("trustStripe") },
    { Icon: QrCode, label: t("trustInstant") },
    { Icon: MessageCircle, label: t("trustSupport") },
    { Icon: MapPin, label: t("trustBelgium") },
  ];
  return (
    <section aria-label={t("realEyebrow")} className="container-page pb-6">
      <div className="flex flex-col gap-5 border-y border-ink/10 py-6 lg:flex-row lg:items-center lg:justify-between">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-4 sm:flex sm:flex-wrap sm:gap-x-8">
          {items.map(({ Icon, label }) => (
            <li key={label} className="flex items-center gap-2.5 text-sm text-ink/75">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-orange">
                <Icon className="size-4" />
              </span>
              {label}
            </li>
          ))}
        </ul>
        <Suspense fallback={null}>
          <Rating locale={locale} />
        </Suspense>
      </div>
    </section>
  );
}
