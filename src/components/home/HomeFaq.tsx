import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import Accordion from "@/components/ui/Accordion";
import type { FaqItem } from "@/lib/types";
import { isTopUpEnabled } from "@/lib/topup";

// Picked from the answers already written for the destination and help pages,
// so every language has them and the wording stays the same everywhere.
const IDS = ["what-is-esim", "delivery", "compatible", "keep-number", "when-install", "hotspot", "payment", "refund", "recharge", "contact"];

export default async function HomeFaq({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "faq" });
  const tr = await getTranslations({ locale, namespace: "homeRedesign" });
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
    <section className="py-12 sm:py-16">
      <div className="container-page grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div>
          <h2 className="text-3xl font-light tracking-tight text-ink sm:text-5xl">{t("title")}</h2>
          <p className="mt-3 max-w-xs text-sm text-muted">{tr("faqIntro")}</p>
          <Link href="/help" className="mt-4 inline-block text-sm font-semibold text-orange hover:underline">
            {tNav("help")} →
          </Link>
        </div>
        <div className="rounded-3xl border border-white bg-white/80 px-6 py-2 shadow-sm">
          <Accordion items={items} />
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </section>
  );
}
