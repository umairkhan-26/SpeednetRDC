import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { LinkButton } from "@/components/ui/Button";
import StepsSection from "@/components/home/StepsSection";
import InstallSteps from "@/components/destinations/InstallSteps";
import SectionHeading from "@/components/ui/SectionHeading";
import { pageMetadata, pageUrls } from "@/i18n/metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { ...(await pageMetadata(locale, "howItWorks")), ...(await pageUrls(locale, "/how-it-works", { key: "howItWorks" })) };
}

export default async function HowItWorksPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "howItWorks" });
  // The explainer exists in French and English; every other language gets the English one.
  const videoName = locale === "fr" ? "explainer-fr" : "explainer-en";
  return (
    <div>
      <section className="mx-auto mt-2 w-[calc(100%-1.5rem)] max-w-[84rem] overflow-hidden rounded-[2.5rem] sm:w-[calc(100%-3rem)] mb-6 bg-ink py-16 sm:py-24">
        <div className="container-page flex flex-col items-center gap-5 text-center">
          <h1 className="max-w-2xl text-4xl font-light tracking-tight text-white sm:text-6xl">
            {t.rich("title", { accent: (chunks) => <span className="text-orange">{chunks}</span> })}
          </h1>
          <p className="max-w-lg text-white/70">{t("subtitle")}</p>
          <LinkButton href="/esim-store" size="lg">
            {t("explore")} <ArrowRight className="size-4 rtl:-scale-x-100" />
          </LinkButton>
        </div>
      </section>

      {/* Plain browser controls: play, volume and mute, fullscreen. Nothing plays until the visitor presses play. */}
      <section className="container-page pb-6">
        <video
          key={videoName}
          className="mx-auto aspect-video w-full max-w-4xl rounded-3xl bg-ink shadow-lg"
          controls
          playsInline
          preload="none"
          poster={`/video/${videoName}.jpg`}
          aria-label={t("videoLabel")}
        >
          <source src={`/video/${videoName}.mp4`} type="video/mp4" />
        </video>
      </section>

      <StepsSection />

      <section className="bg-white py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading eyebrow={t("setupEyebrow")} title={t("setupTitle")} align="center" />
          <div className="mt-8">
            <InstallSteps />
          </div>
        </div>
      </section>
    </div>
  );
}
