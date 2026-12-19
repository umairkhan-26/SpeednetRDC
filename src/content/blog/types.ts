export type BlogBlock =
  | { h2: string }
  | { p: string }
  | { list: string[] }
  | { steps: string[] };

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
  /** Only the languages listed here get the post; the others are sent to the first. */
  text: { en: BlogText } & Partial<Record<string, BlogText>>;
};
