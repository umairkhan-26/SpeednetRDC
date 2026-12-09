import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import { pageUrls } from "@/i18n/metadata";
import DestinationExplorer from "@/components/home/DestinationExplorer";
import StepsSection from "@/components/home/StepsSection";
import ValueProps from "@/components/home/ValueProps";
import HomeFaq from "@/components/home/HomeFaq";
import Testimonials from "@/components/reviews/Testimonials";
import PhysicalSimPromo from "@/components/home/PhysicalSimPromo";
import { includedPlanFacts } from "@/lib/physical-sim";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageUrls(locale, "");
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <>
      <Hero />
      <ValueProps />
      <DestinationExplorer />
      <StepsSection />
      <Testimonials locale={locale} />
      <PhysicalSimPromo gb={includedPlanFacts().gb} />
      <HomeFaq locale={locale} />
    </>
  );
}
