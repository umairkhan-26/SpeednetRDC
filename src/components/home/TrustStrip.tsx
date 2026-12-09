import { Suspense } from "react";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { formatTag } from "@/i18n/routing";
import { QrCode } from "lucide-react";
import { BRAND_COLORS, BrandMark } from "@/components/ui/BrandLogos";
import Flag from "@/components/ui/Flag";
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
  const tile = "flex size-12 shrink-0 items-center justify-center rounded-2xl";
  const items = [
    {
      label: t("trustStripe"),
      mark: <span className={tile} style={{ backgroundColor: BRAND_COLORS.stripe }}><BrandMark name="stripe" color="#fff" className="size-6" /></span>,
    },
    {
      label: t("trustInstant"),
      mark: <span className={`${tile} bg-gradient-to-br from-orange-soft to-orange text-white`}><QrCode className="size-6" strokeWidth={2.2} /></span>,
    },
    {
      label: t("trustSupport"),
      mark: <span className={tile} style={{ backgroundColor: BRAND_COLORS.whatsapp }}><BrandMark name="whatsapp" color="#fff" className="size-6" /></span>,
    },
    {
      label: t("trustBelgium"),
      mark: <span className={`${tile} overflow-hidden bg-panel`}><Flag iso="BE" className="h-6 w-9 rounded-[4px]" /></span>,
    },
  ];
  return (
    <section aria-label={t("realEyebrow")} className="container-page pb-6">
      <div className="flex flex-col gap-6 border-y border-ink/10 py-8">
        <ul className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {items.map(({ label, mark }) => (
            <li key={label} className="flex items-center gap-3.5 text-base font-semibold leading-snug text-ink">
              {mark}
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
