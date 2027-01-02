import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { manrope } from "@/fonts/manrope";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import "../globals.css";
import SiteChrome from "@/components/layout/SiteChrome";
import Providers from "../providers";
import { LOGO_URL, SHARE_IMAGE, SITE_URL } from "@/lib/site";
import { SOCIAL_LINKS, SUPPORT_EMAIL, SUPPORT_PHONE } from "@/lib/contact";
import { languageTag, routing, textDirection } from "@/i18n/routing";
import { getTranslations } from "next-intl/server";
import { loadMessages } from "@/i18n/messages";
import InviteBanner from "@/components/rewards/InviteBanner";
import { isRewardsEnabled } from "@/lib/rewards/repository";



export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale, namespace: "meta" });
  const TITLE = t("siteTitle");
  const DESCRIPTION = t("siteDescription");

  return {
    metadataBase: new URL(SITE_URL),
    title: TITLE,
    description: DESCRIPTION,
    // No canonical here: each page sets its own (pageUrls in src/i18n/metadata.ts).
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      siteName: "SpeedNetRDC",
      type: "website",
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: TITLE,
      description: DESCRIPTION,
      images: [SHARE_IMAGE.url],
    },
    // Meta Business domain verification (a public value, not a secret).
    verification: {
      other: { "facebook-domain-verification": "ytdt36unujf4wlsxfdsywh8sos9op7" },
    },
  };
}

export default async function LocaleRootLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Passed explicitly rather than relying on next-intl's request-config
  // auto-detection (which depends on a header forwarded via Proxy's
  // NextResponse.next({request:{headers}}) — verified broken in this
  // Next.js version/webpack setup: a hand-rolled test header set the same
  // way never reached a Server Component's headers() read). params.locale
  // is Next's own dynamic route segment resolution, independently verified
  // reliable via the <html lang> attribute.
  const messages = await loadMessages(locale);

  // Tells search engines who we are (name, logo, how to reach us, which social
  // accounts are ours) and what the site is. No legal name or address on
  // purpose: which entity sells is a decision for the owner.
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "SpeedNetRDC",
    url: SITE_URL,
    logo: LOGO_URL,
    email: SUPPORT_EMAIL,
    telephone: SUPPORT_PHONE,
    contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: SUPPORT_EMAIL, telephone: SUPPORT_PHONE },
    sameAs: SOCIAL_LINKS.map((s) => s.href),
  };
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "SpeedNetRDC",
    url: SITE_URL,
    inLanguage: languageTag(locale),
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  return (
    <html lang={languageTag(locale)} dir={textDirection(locale)} className={`${manrope.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-page text-ink">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }} />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers>
            {isRewardsEnabled() && <InviteBanner />}
            <SiteChrome locale={locale}>{children}</SiteChrome>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
