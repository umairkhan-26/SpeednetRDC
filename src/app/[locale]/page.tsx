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
import TrustStrip from "@/components/home/TrustStrip";
import RealTeam from "@/components/home/RealTeam";
import CompatSection from "@/components/home/CompatSection";
import { bestSellingCountries } from "@/lib/popular-destinations";
import PhysicalSimPromo from "@/components/home/PhysicalSimPromo";
import { includedPlanFacts } from "@/lib/physical-sim";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageUrls(locale, "");
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  // Same sales ranking as the footer (last 90 days); empty until the database answers.
  const bestSellers = bestSellingCountries().slice(0, 12);
  return (
    <>
      <Hero />
      <TrustStrip locale={locale} />
      <IntroStatement />
      <DestinationExplorer bestSellers={bestSellers} />
      <TravelMoments />
      <StepsSection />
      <GlobeMarquee bestSellers={bestSellers} />
      <ValueProps />
      <PricingBand />
      <CompatSection locale={locale} />
      <PhysicalSimPromo gb={includedPlanFacts().gb} />
      <Testimonials locale={locale} />
      <RealTeam locale={locale} />
      <HomeFaq locale={locale} />
      <CtaBand />
    </>
  );
}
