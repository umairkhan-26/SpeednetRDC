import type { SocialNetwork } from "@/lib/contact";
import { BRAND_COLORS, BrandMark, InstagramMark } from "@/components/ui/BrandLogos";

/** Our social networks with their real logos, in brand colours. */
export default function SocialIcon({ network, className }: { network: SocialNetwork; className?: string }) {
  if (network === "Instagram") return <InstagramMark className={className} />;
  if (network === "Facebook") return <BrandMark name="facebook" color={BRAND_COLORS.facebook} className={className} />;
  return <BrandMark name="tiktok" color="#000" className={className} />;
}
