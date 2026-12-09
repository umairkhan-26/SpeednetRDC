import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Accordion from "@/components/ui/Accordion";
import SectionHeading from "@/components/ui/SectionHeading";
import type { FaqItem } from "@/lib/types";
import { isTopUpEnabled } from "@/lib/topup";

// Picked from the answers already written for the destination and help pages,
// so every language has them and the wording stays the same everywhere.
const IDS = ["what-is-esim", "delivery", "compatible", "keep-number", "when-install", "hotspot", "payment", "refund", "recharge", "contact"];

export default async function HomeFaq({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "faq" });
  const tNav = await getTranslations({ locale, namespace: "nav" });
  const all = [...(t.raw("destination") as FaqItem[]), ...(t.raw("help") as FaqItem[])];
  const items = IDS.map((id) => all.find((f) => f.id === id)).filter(
    (f): f is FaqItem => !!f && (isTopUpEnabled() || f.id !== "recharge"),
  );

  // Lets search engines show the questions and answers directly in results.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="container-page mx-auto max-w-3xl">
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} align="center" />
        <div className="mt-8">
          <Accordion items={items} />
        </div>
        <p className="mt-6 text-center text-sm">
          <Link href="/help" className="font-semibold text-orange hover:underline">
            {tNav("help")} →
          </Link>
        </p>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </section>
  );
}
