import type { Metadata } from "next";
import { pageUrls } from "@/i18n/metadata";
import LegalPage from "@/components/legal/LegalPage";
import RefundsEn from "@/components/legal/content/refunds-en";
import RefundsFr from "@/components/legal/content/refunds-fr";
import RefundsEs from "@/components/legal/content/refunds-es";
import RefundsPt from "@/components/legal/content/refunds-pt";
import RefundsNl from "@/components/legal/content/refunds-nl";
import RefundsDe from "@/components/legal/content/refunds-de";
import RefundsIt from "@/components/legal/content/refunds-it";
import RefundsAr from "@/components/legal/content/refunds-ar";
import RefundsZh from "@/components/legal/content/refunds-zh";
import RefundsJa from "@/components/legal/content/refunds-ja";
import RefundsKo from "@/components/legal/content/refunds-ko";

const TITLES: Record<string, string> = { en: "Refund Policy", fr: "Politique de remboursement", es: "Política de reembolso", pt: "Política de Reembolso", nl: "Terugbetalingsbeleid", de: "Erstattungsrichtlinie", it: "Politica di rimborso", ar: "سياسة الاسترداد", zh: "退款政策", ja: "返金ポリシー", ko: "환불 정책" };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${TITLES[locale] ?? TITLES.en} — SpeedNetRDC`, ...(await pageUrls(locale, "/refunds")) };
}

export default async function RefundsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const CONTENT = { en: RefundsEn, fr: RefundsFr, es: RefundsEs, pt: RefundsPt, nl: RefundsNl, de: RefundsDe, it: RefundsIt, ar: RefundsAr, zh: RefundsZh, ja: RefundsJa, ko: RefundsKo };
  const Content = CONTENT[locale as keyof typeof CONTENT] ?? RefundsEn;
  return <LegalPage title={TITLES[locale] ?? TITLES.en} locale={locale}><Content /></LegalPage>;
}
