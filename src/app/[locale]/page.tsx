import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import { pageUrls } from "@/i18n/metadata";
import IntroStatement from "@/components/home/IntroStatement";
import TravelMoments from "@/components/home/TravelMoments";
import GlobeMarquee from "@/components/home/GlobeMarquee";
import PricingBand from "@/components/home/PricingBand";
import CtaBand from "@/components/home/CtaBand";
import StepsSection from "@/components/home/StepsSection";
import ValueProps from "@/components/home/ValueProps";
import HomeFaq from "@/components/home/HomeFaq";
import Testimonials from "@/components/reviews/Testimonials";
import DestinationExplorer from "@/components/home/DestinationExplorer";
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
      <IntroStatement />
      <DestinationExplorer />
      <TravelMoments />
      <StepsSection />
      <GlobeMarquee />
      <ValueProps />
      <PricingBand />
      <div className="h-6 sm:h-10" />
      <PhysicalSimPromo gb={includedPlanFacts().gb} />
      <Testimonials locale={locale} />
      <HomeFaq locale={locale} />
      <CtaBand />
    </>
  );
}
