export type BlogBlock =
  | { h2: string }
  | { p: string }
  | { list: string[] }
  | { steps: string[] }
  /** A comparison table: the first row holds the column titles, the first cell of each row its name. */
  | { table: string[][] }
  /** The places one regional product covers, read from the plan data. */
  | { coverage: string }
  /** Links to every country of a region that has its own plans, with its lowest price. */
  | { ownPlans: string }
  /** Links to the named countries, with their lowest price. */
  | { destinations: string[] }
  /** A button to another page of the site, in the reader's language. */
  | { link: string; label: string };

export type BlogText = {
  title: string;
  /** Short summary: the list card and the search-engine description. */
  summary: string;
  body: BlogBlock[];
  faq: { question: string; answer: string }[];
};

export type BlogPost = {
  slug: string;
  /** false = draft: visible on a developer's computer, hidden on the live site. */
  published: boolean;
  /** ISO date, shown on the page and in the sitemap. */
  date: string;
  image: string;
  /** Country page whose plans are listed under the text, with today's prices. */
  countrySlug?: string;
  /** A region whose multi-country plans are listed under the text. */
  regionSlug?: import("@/lib/types").RegionSlug;
  /** Only the languages listed here get the post; the others are sent to the first. */
  text: { en: BlogText } & Partial<Record<string, BlogText>>;
};
