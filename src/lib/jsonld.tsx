import { SITE_URL } from "@/lib/site";

/** Structured data for search engines, written into the page as JSON-LD. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // "<" is escaped so no text in the data can close the script tag early.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/**
 * The trail of pages leading to this one ("SpeedNetRDC > Destinations > Japan").
 * `trail` is every step after the home page, each with its path after the
 * language ("/destinations") and its name in the page's language.
 */
export function breadcrumbs(locale: string, trail: { name: string; path: string }[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "SpeedNetRDC", path: "" }, ...trail].map((step, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: step.name,
      item: `${SITE_URL}/${locale}${step.path}`,
    })),
  };
}

/**
 * An eSIM product with the range of prices on the page. Prices are the ones
 * shown on the plan cards, in euros. Returns null when no plan is on sale, so
 * the page claims no offer it cannot back up.
 */
export function esimProduct(args: { name: string; description: string; url: string; prices: number[] }): Record<string, unknown> | null {
  if (!args.prices.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: args.name,
    description: args.description,
    url: args.url,
    brand: { "@type": "Brand", name: "SpeedNetRDC" },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "EUR",
      lowPrice: Math.min(...args.prices).toFixed(2),
      highPrice: Math.max(...args.prices).toFixed(2),
      offerCount: args.prices.length,
      availability: "https://schema.org/InStock",
    },
  };
}
