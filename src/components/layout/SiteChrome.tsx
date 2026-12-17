import type { ReactNode } from "react";
import type { AppLocale } from "@/i18n/routing";
import Header from "./Header";
import Footer from "./Footer";
import ChatBubble from "./ChatBubble";
import CursorTrail from "./CursorTrail";
import CookieBanner from "@/components/consent/CookieBanner";
import MetaPixel from "@/components/consent/MetaPixel";
import AdTags from "@/components/consent/AdTags";
import Snowfall from "@/components/festive/Snowfall";
import WelcomeOffer from "@/components/offers/WelcomeOffer";
import { legalPagesLive } from "@/lib/legal";

export default function SiteChrome({
  children,
  locale,
}: {
  children: ReactNode;
  locale: AppLocale;
}) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer locale={locale} />
      <ChatBubble />
      <CursorTrail />
      <Snowfall />
      <WelcomeOffer />
      <MetaPixel />
      <AdTags />
      <CookieBanner privacyLink={legalPagesLive()} />
    </>
  );
}
