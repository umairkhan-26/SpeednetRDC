"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowRight, ChevronRight, TrendingUp } from "lucide-react";
import { clsx } from "clsx";
import { popularDestinations } from "@/data/popular-destinations";
import { countries, getCountryBySlug } from "@/data/countries";
import { POPULAR_COUNTRIES } from "@/data/popular-countries";
import { getRegionBySlug } from "@/data/regions";
import { getGlobalCountryCount, getGlobalPlans } from "@/data/plans";
import { useNames } from "@/i18n/use-names";
import Eyebrow from "@/components/ui/Eyebrow";
import Reveal from "@/components/ui/Reveal";
import Flag from "@/components/ui/Flag";

const TABS = ["popular", "countries", "regions", "global"] as const;
type Tab = (typeof TABS)[number];

const REGIONS = ["europe", "asia", "americas", "africa", "middle-east", "caribbean"];

// Single-country tiles only (Europe and Global have their own tabs), plus the
// United States, which the popular grid does not list. Nine fills three rows.
const COUNTRIES = [
  ...popularDestinations.filter((d) => d.href.startsWith("/destinations/")).map((d) => ({ slug: d.slug, name: d.name, iso: d.iso, fromPrice: d.fromPrice })),
  ...(["united-states"] as const).flatMap((slug) => {
    const c = getCountryBySlug(slug);
    return c ? [{ slug, name: c.name, iso: c.iso, fromPrice: c.fromPrice }] : [];
  }),
];

/** Three overlapping round flags: a region or the world at a glance. */
function FlagStack({ isos }: { isos: string[] }) {
  return (
    <span className="flex -space-x-3 rtl:space-x-reverse">
      {isos.slice(0, 3).map((iso, i) => (
        <span key={iso} className="flex size-9 items-center justify-center overflow-hidden rounded-full ring-2 ring-panel" style={{ zIndex: 3 - i }}>
          <Flag iso={iso} className="h-9 w-14 max-w-none" />
        </span>
      ))}
    </span>
  );
}

// Well-known countries of each region, for its flag stack (all sold in that region).
const REGION_FLAGS: Record<string, string[]> = {
  europe: ["FR", "ES", "DE"],
  asia: ["JP", "TH", "KR"],
  americas: ["US", "BR", "MX"],
  africa: ["MA", "ZA", "KE"],
  "middle-east": ["AE", "SA", "QA"],
  caribbean: ["DO", "JM", "BS"],
};

const cardClass =
  "group flex items-center gap-4 rounded-2xl border border-transparent bg-panel p-4 transition-all hover:-translate-y-0.5 hover:border-orange/40 hover:shadow-[0_16px_40px_-20px_rgba(240,97,4,0.45)]";

function Card({
  href,
  lead,
  title,
  meta,
  price,
  rank,
}: {
  rank?: number;
  href: string;
  lead: React.ReactNode;
  title: string;
  meta?: string;
  price: string;
}) {
  return (
    <Link href={href} className={cardClass}>
      {rank !== undefined && <span className="w-5 shrink-0 text-center text-sm font-semibold text-orange">{rank}</span>}
      <span className="flex h-10 w-14 shrink-0 items-center justify-center">{lead}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-ink">{title}</span>
        <span className="block truncate text-sm text-muted">{meta ? `${meta} · ${price}` : price}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
    </Link>
  );
}

export default function DestinationExplorer({ bestSellers = [] }: { bestSellers?: string[] }) {
  const t = useTranslations("home.popularDestinations");
  const tr = useTranslations("homeRedesign");
  const hl = (c: React.ReactNode) => <span className="text-orange">{c}</span>;
  const tStrip = useTranslations("home.regionalStrip");
  const tNav = useTranslations("nav");
  const tRegions = useTranslations("regions");
  const names = useNames();
  const [tab, setTab] = useState<Tab>("popular");

  const tabLabel: Record<Tab, string> = {
    popular: tr("popularTab"),
    countries: tNav("destinations"),
    regions: tNav("regionalPlans"),
    global: tNav("globalPlans"),
  };
  const seeAll: Record<Tab, { href: string; label: string }> = {
    popular: { href: "/destinations", label: t("allDestinations") },
    countries: { href: "/destinations", label: t("allDestinations") },
    regions: { href: "/regional-plans", label: tStrip("seeAllRegions") },
    global: { href: "/global-plans", label: tNav("globalPlans") },
  };
  const from = (price: number) => tStrip("fromPrice", { price: names.price(price) });
  // Best sellers (from real orders) first, then the curated popular countries.
  const sold = new Set(bestSellers);
  const popular = [...new Set([...bestSellers, ...POPULAR_COUNTRIES, ...countries.filter((c) => c.popular).map((c) => c.slug)])]
    .flatMap((slug) => {
      const c = getCountryBySlug(slug);
      return c ? [c] : [];
    })
    .slice(0, 9);
  const globalFrom = Math.min(...getGlobalPlans("budget").map((p) => p.price));

  return (
    <section className="container-page py-16 sm:py-24">
      <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <Eyebrow>{tr("exploreEyebrow")}</Eyebrow>
          <h2 className="mt-4 text-4xl font-light tracking-tight text-ink sm:text-5xl">{tr.rich("exploreTitle", { hl })}</h2>
          <p className="mt-4 max-w-lg text-ink/65">{tr("exploreSubtitle")}</p>
        </div>
        <Link href={seeAll[tab].href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-ink hover:text-orange">
          {seeAll[tab].label} <ArrowRight className="size-3.5 rtl:-scale-x-100" />
        </Link>
      </Reveal>

      <div role="tablist" className="mt-10 inline-flex max-w-full overflow-x-auto rounded-full bg-panel p-1">
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`dest-tab-${id}`}
            aria-selected={tab === id}
            aria-controls="dest-panel"
            onClick={() => setTab(id)}
            className={clsx(
              "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
              tab === id ? "bg-ink text-white" : "text-ink/70 hover:text-ink",
            )}
          >
            {tabLabel[id]}
          </button>
        ))}
      </div>

      {tab === "popular" && bestSellers.length > 0 && (
        <p className="mt-4 flex items-center gap-2 text-sm text-ink/55">
          <TrendingUp className="size-4 text-orange" /> {tr("popularNoteSales")}
        </p>
      )}

      <div
        id="dest-panel"
        role="tabpanel"
        aria-labelledby={`dest-tab-${tab}`}
        className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
      >
        {tab === "popular" &&
          popular.map((c, i) => (
            <Card
              key={c.slug}
              href={`/destinations/${c.slug}`}
              rank={sold.has(c.slug) ? i + 1 : undefined}
              lead={<Flag iso={c.iso} className="h-10 w-14" />}
              title={names.country(c)}
              price={from(c.fromPrice)}
            />
          ))}

        {tab === "countries" &&
          COUNTRIES.map((d) => (
            <Card
              key={d.slug}
              href={`/destinations/${d.slug}`}
              lead={<Flag iso={d.iso} className="h-10 w-14" />}
              title={names.country(d)}
              price={from(d.fromPrice)}
            />
          ))}

        {tab === "regions" &&
          REGIONS.map((slug) => {
            const region = getRegionBySlug(slug);
            if (!region) return null;
            return (
              <Card
                key={slug}
                href={`/regional-plans/${slug}`}
                lead={<FlagStack isos={REGION_FLAGS[slug] ?? []} />}
                title={tRegions(slug as never)}
                meta={tStrip("countriesCountPlain", { count: region.countryCount })}
                price={from(region.fromPrice)}
              />
            );
          })}

        {tab === "global" && (
          <Card
            href="/global-plans"
            lead={<FlagStack isos={["US", "FR", "JP"]} />}
            title={tStrip("global")}
            meta={tStrip("countriesCount", { count: getGlobalCountryCount() })}
            price={from(globalFrom)}
          />
        )}
      </div>
    </section>
  );
}
