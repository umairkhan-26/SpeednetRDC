import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { languageTag, routing } from "@/i18n/routing";
import { SHARE_IMAGE, SITE_URL } from "@/lib/site";

/** A translated page title ("<title> — SpeedNetRDC") from the "meta" namespace. */
export async function pageMetadata(locale: string, key: string, values?: Record<string, string | number>): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "meta" });
  return { title: `${t(key, values)} — SpeedNetRDC` };
}

/** Which page this is, so its own description and link-preview text are used. */
export type PageCopy = { key: string; values?: Record<string, string | number> };

/**
 * A page's own address for search engines and link previews: its canonical URL,
 * the same page in every other language (hreflang) and the Open Graph URL.
 * `path` is the part after the language ("" for the home page, "/help").
 * Every indexable page spreads this into its metadata; the layout sets none,
 * so a page that forgets it claims no other page's address.
 *
 * `copy` names the page's entry in the "meta" namespace (title at `meta.<key>`,
 * description at `meta.desc.<key>`). With it the page gets its own description
 * and its own link-preview title and text; without it the site's are used.
 */
export async function pageUrls(locale: string, path: string, copy?: PageCopy): Promise<Pick<Metadata, "alternates" | "openGraph" | "description">> {
  const t = await getTranslations({ locale, namespace: "meta" });
  // hreflang: one entry per site language, keyed by its language tag
  // (European Portuguese is "pt-PT").
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[languageTag(l)] = `${SITE_URL}/${l}${path}`;
  languages["x-default"] = `${SITE_URL}/${routing.defaultLocale}${path}`;

  const url = `${SITE_URL}/${locale}${path}`;
  const title = copy ? `${t(copy.key, copy.values)} — SpeedNetRDC` : t("siteTitle");
  const description = copy ? t(`desc.${copy.key}`, copy.values) : t("siteDescription");
  return {
    alternates: { canonical: url, languages },
    description,
    // Next replaces openGraph as a whole, so every field comes along.
    openGraph: { title, description, url, siteName: "SpeedNetRDC", type: "website", images: [SHARE_IMAGE] },
  };
}
