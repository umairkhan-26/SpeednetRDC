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
 * An eSIM product with its offer. Prices are the ones shown on the plan cards,
 * in euros. By default the offer is the range of those prices; with
 * `lowestOnly` it is a single offer at the cheapest one. Returns null when no
 * plan is on sale, so the page claims no offer it cannot back up.
 */
export function esimProduct(args: { name: string; description: string; url: string; prices: number[]; image?: string; lowestOnly?: boolean }): Record<string, unknown> | null {
  if (!args.prices.length) return null;
  const lowest = Math.min(...args.prices).toFixed(2);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: args.name,
    description: args.description,
    url: args.url,
    ...(args.image && { image: args.image }),
    brand: { "@type": "Brand", name: "SpeedNetRDC" },
    offers: {
      ...(args.lowestOnly
        ? { "@type": "Offer", price: lowest, url: args.url }
        : { "@type": "AggregateOffer", lowPrice: lowest, highPrice: Math.max(...args.prices).toFixed(2), offerCount: args.prices.length }),
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
    },
  };
}

/** A travel guide. `path` is the page's path after the site address, with its language. */
export function blogPosting(args: { title: string; summary: string; path: string; locale: string; date: string; image: string }): Record<string, unknown> {
  const brand = { "@type": "Organization", name: "SpeedNetRDC", url: SITE_URL };
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: args.title,
    description: args.summary,
    inLanguage: args.locale,
    datePublished: args.date,
    image: `${SITE_URL}${args.image}`,
    mainEntityOfPage: `${SITE_URL}${args.path}`,
    author: brand,
    publisher: brand,
  };
}

/** The questions and answers shown on a page. */
export function faqPage(items: { question: string; answer: string }[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
  };
}
