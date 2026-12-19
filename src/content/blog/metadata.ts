import type { Metadata } from "next";
import { languageTag } from "@/i18n/routing";
import { SHARE_IMAGE, SITE_URL } from "@/lib/site";

/** Like pageUrls, but hreflang lists only the languages the blog page exists in. */
export function blogMetadata(locale: string, locales: string[], path: string, title: string, description: string): Metadata {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[languageTag(l)] = `${SITE_URL}/${l}${path}`;
  languages["x-default"] = `${SITE_URL}/en${path}`;
  const url = `${SITE_URL}/${locale}${path}`;
  return {
    title: `${title} — SpeedNetRDC`,
    description,
    alternates: { canonical: url, languages },
    openGraph: { title, description, url, siteName: "SpeedNetRDC", type: "article", images: [SHARE_IMAGE] },
  };
}
