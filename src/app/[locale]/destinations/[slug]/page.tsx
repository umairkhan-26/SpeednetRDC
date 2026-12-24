import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import Flag from "@/components/ui/Flag";
import { Radio, ShieldCheck, Signal } from "lucide-react";
import { getCountryBySlug, countries } from "@/data/countries";
import { getMultiCountryPlansCovering, getPlansForCountry } from "@/data/plans";
import { getPostsForCountry } from "@/content/blog";
import { getDestinationText } from "@/content/destinations";
import GuideCard from "@/components/blog/GuideCard";
import PlanCard from "@/components/plans/PlanCard";
import Testimonials from "@/components/reviews/Testimonials";
import InstallSteps from "@/components/destinations/InstallSteps";
import Accordion from "@/components/ui/Accordion";
import SectionHeading from "@/components/ui/SectionHeading";
import DeviceCompatibilityChecker from "@/components/device-compat/DeviceCompatibilityChecker";
import { getNames } from "@/i18n/get-names";
import { breadcrumbs, esimProduct, faqPage, JsonLd } from "@/lib/jsonld";
import { SITE_URL } from "@/lib/site";
import { pageMetadata, pageUrls } from "@/i18n/metadata";
import type { FaqItem } from "@/lib/types";

export function generateStaticParams() {
  return countries.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }): Promise<Metadata> {
  const { slug, locale } = await params;
  const country = getCountryBySlug(slug);
  if (!country) return pageMetadata(locale, "destinationFallback");
  const names = await getNames(locale);
  const plans = getPlansForCountry(country.slug);
  const page = {
    ...(await pageMetadata(locale, "destination", { country: names.country(country) })),
    ...(await pageUrls(locale, `/destinations/${country.slug}`, { key: "destination", values: { country: names.country(country) } })),
  };
  if (!getDestinationText(slug, plans, names)) return page;
  // Countries with their own text also show their lowest price in the search result.
  const t = await getTranslations({ locale });
  const from = t("regionalPlans.from", { price: names.price(Math.min(...plans.map((p) => p.price))) });
  const title = `${t("meta.destination", { country: names.country(country) })} ${from} — SpeedNetRDC`;
  return { ...page, title, openGraph: { ...page.openGraph, title } };
}

export default async function DestinationPage({ params }: { params: Promise<{ slug: string; locale: string }> }) {
  const { slug, locale } = await params;
  const country = getCountryBySlug(slug);
  if (!country) notFound();

  const t = await getTranslations({ locale, namespace: "destination" });
  const tCoverage = await getTranslations({ locale, namespace: "coverage" });
  const tTaglines = await getTranslations({ locale, namespace: "taglines" });
  const tFaq = await getTranslations({ locale, namespace: "faq" });
  const names = await getNames(locale);
  const countryName = names.country(country);
  const tagline = tTaglines.has(`custom.${country.slug}`)
    ? tTaglines(`custom.${country.slug}`)
    : tTaglines("default", { country: countryName });

  const plans = getPlansForCountry(country.slug);
  const otherPlans = getMultiCountryPlansCovering(country.name);
  const guides = getPostsForCountry(locale, country);
  const text = getDestinationText(country.slug, plans, names);
  const faq = [...(text?.faq ?? []), ...(tFaq.raw("destination") as FaqItem[])];
  const photoIsOurs = country.heroImage.startsWith("/");

  const tBlog = await getTranslations({ locale, namespace: "blog" });
  const tNav = await getTranslations({ locale, namespace: "nav" });
  const tMeta = await getTranslations({ locale, namespace: "meta" });
  const product = esimProduct({
    name: tMeta("destination", { country: countryName }),
    description: tMeta("desc.destination", { country: countryName }),
    url: `${SITE_URL}/${locale}/destinations/${country.slug}`,
    prices: plans.map((p) => p.price),
    image: new URL(country.heroImage, SITE_URL).href,
    lowestOnly: true,
  });

  return (
    <div>
      <JsonLd data={breadcrumbs(locale, [{ name: tNav("destinations"), path: "/destinations" }, { name: countryName, path: `/destinations/${country.slug}` }])} />
      {product && <JsonLd data={product} />}
      <JsonLd data={faqPage(faq)} />
      <section className={`relative mx-auto mt-2 w-[calc(100%-1.5rem)] max-w-[84rem] overflow-hidden rounded-[2.5rem] sm:w-[calc(100%-3rem)] bg-ink ${photoIsOurs ? "flex min-h-[340px] flex-col justify-center sm:min-h-[420px]" : ""}`}>
        <Image
          src={country.heroImage}
          alt=""
          fill
          priority
          quality={90}
          sizes="100vw"
          className={photoIsOurs ? "object-cover object-[50%_40%]" : "object-cover opacity-40"}
        />
        {/* Our own photographs are shown at full brightness with just enough shade to read the title;
            the older catalogue photos stay dimmed. */}
        <div
          className={
            photoIsOurs
              ? "pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/40 to-ink/30"
              : "pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/40"
          }
        />
        <div className="container-page relative flex flex-col items-center gap-5 py-16 text-center sm:py-20">
          <span className="rounded-xl bg-white/95 p-2 shadow"><Flag iso={country.iso} className="h-8 w-12 rounded-md" /></span>
          <h1 className="text-4xl font-light tracking-tight text-white sm:text-6xl">{t("title", { country: countryName })}</h1>
          <p className="max-w-lg text-white/70">{tagline}</p>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-1.5 text-xs font-medium text-white/85">
              {t("oneCountry")}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-1.5 text-xs font-medium text-white/85">
              <Signal className="size-3.5" /> {t("networks", { count: country.networkCount })}
            </span>
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <SectionHeading eyebrow={t("plansEyebrow")} title={t("plansTitle")} align="center" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>
        {otherPlans.length > 0 && (
          <div className="mt-14">
            <SectionHeading eyebrow={t("alsoEyebrow")} title={t("alsoTitle", { country: countryName })} align="center" />
            <p className="mx-auto mt-3 max-w-2xl text-center text-sm text-muted">{t("alsoText")}</p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {otherPlans.map((plan) => (
                <PlanCard key={plan.id} plan={plan} />
              ))}
            </div>
          </div>
        )}
      </section>

      {text && (
        <section className="bg-white py-16">
          <div className="container-page">
            <div className="mx-auto max-w-3xl">
              <SectionHeading title={text.title} />
              <p className="mt-5 leading-relaxed text-ink/85">{text.intro}</p>
              {text.faq.map((item) => (
                <div key={item.id} className="mt-8">
                  <h3 className="text-xl font-semibold text-ink">{item.question}</h3>
                  <p className="mt-2 leading-relaxed text-ink/85">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {guides.length > 0 && (
        <section className={`container-page pb-16 ${text ? "pt-16" : ""}`}>
          <SectionHeading title={tBlog("title")} align="center" />
          <div className="mt-8 flex flex-wrap justify-center gap-5 *:w-full sm:*:w-[calc(50%-0.625rem)] lg:*:w-[calc(33.333%-0.834rem)]">
            {guides.map((post) => <GuideCard key={post.slug} post={post} locale={locale} />)}
          </div>
        </section>
      )}

      <Testimonials locale={locale} planIds={plans.map((p) => p.id)} />

      <section className="bg-white py-16">
        <div className="container-page">
          <SectionHeading eyebrow={tCoverage("eyebrow")} title={tCoverage("title")} />
          <div className="mt-6 grid gap-5 lg:grid-cols-[2fr_1fr]">
            <div className="rounded-2xl border border-line bg-cream p-5">
              <p className="text-sm font-semibold text-ink">{tCoverage("countriesCovered", { count: 1 })}</p>
              <p className="mt-3 text-sm text-muted">{countryName}</p>
            </div>
            <div className="space-y-4">
              <div className="rounded-2xl border border-line bg-cream p-5">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <Radio className="size-4" /> {tCoverage("availableNetworks")}
                </p>
                <ul className="mt-3 space-y-1.5 text-sm text-muted">
                  {country.networks.map((n) => (
                    <li key={n}>&bull; {n}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <SectionHeading eyebrow={t("setupEyebrow")} title={t("installTitle")} align="center" />
        <div className="mt-8">
          <InstallSteps />
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="container-page">
          <SectionHeading eyebrow={t("deviceEyebrow")} title={t("deviceTitle")} align="center" />
          <div className="mt-8">
            <DeviceCompatibilityChecker />
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="mx-auto max-w-3xl">
          <SectionHeading eyebrow={tFaq("eyebrow")} title={tFaq("title")} />
          <div className="mt-6">
            <Accordion items={tFaq.raw("destination") as FaqItem[]} />
          </div>
        </div>
      </section>

      <section className="container-page pb-16 text-center">
        <ShieldCheck className="mx-auto size-6 text-orange" />
        <p className="mt-2 text-sm text-muted">
          {t("needDifferent")}{" "}
          <Link href="/destinations" className="font-semibold text-orange hover:underline">
            {t("browseAll")}
          </Link>
        </p>
      </section>
    </div>
  );
}
