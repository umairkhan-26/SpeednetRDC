import type { Metadata } from "next";
import { pageUrls } from "@/i18n/metadata";
import LegalPage from "@/components/legal/LegalPage";
import TermsEn from "@/components/legal/content/terms-en";
import TermsFr from "@/components/legal/content/terms-fr";
import TermsEs from "@/components/legal/content/terms-es";
import TermsPt from "@/components/legal/content/terms-pt";
import TermsNl from "@/components/legal/content/terms-nl";
import TermsDe from "@/components/legal/content/terms-de";
import TermsIt from "@/components/legal/content/terms-it";
import TermsAr from "@/components/legal/content/terms-ar";
import TermsZh from "@/components/legal/content/terms-zh";
import TermsJa from "@/components/legal/content/terms-ja";
import TermsKo from "@/components/legal/content/terms-ko";
import RewardsTerms from "@/components/legal/content/rewards-terms";
import { isRewardsEnabled } from "@/lib/rewards/repository";

const TITLES: Record<string, string> = { en: "Terms & Conditions", fr: "Conditions générales", es: "Términos y condiciones", pt: "Termos e Condições", nl: "Algemene voorwaarden", de: "Allgemeine Geschäftsbedingungen", it: "Termini e condizioni", ar: "الشروط والأحكام", zh: "条款和条件", ja: "利用規約", ko: "이용약관" };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${TITLES[locale] ?? TITLES.en} — SpeedNetRDC`, ...(await pageUrls(locale, "/terms")) };
}

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const CONTENT = { en: TermsEn, fr: TermsFr, es: TermsEs, pt: TermsPt, nl: TermsNl, de: TermsDe, it: TermsIt, ar: TermsAr, zh: TermsZh, ja: TermsJa, ko: TermsKo };
  const Content = CONTENT[locale as keyof typeof CONTENT] ?? TermsEn;
  return <LegalPage title={TITLES[locale] ?? TITLES.en} locale={locale}><Content />{isRewardsEnabled() && <RewardsTerms locale={locale} />}</LegalPage>;
}
