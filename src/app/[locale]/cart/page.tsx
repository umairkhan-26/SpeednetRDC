import type { Metadata } from "next";
import CartClient from "./CartClient";
import { isEsimCheckoutEnabled } from "@/lib/checkout/availability";
import { EsimSalesPausedPage } from "@/components/checkout/EsimSalesPaused";
import { pageMetadata } from "@/i18n/metadata";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { ...(await pageMetadata(locale, "cart")), robots: { index: false, follow: false } };
}

export default function CartPage() {
  if (!isEsimCheckoutEnabled()) return <EsimSalesPausedPage />;
  return <CartClient />;
}
