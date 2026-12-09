// How customers reach us. The WhatsApp number comes from
// NEXT_PUBLIC_WHATSAPP_NUMBER (international format, e.g. +32 470 12 34 56);
// it's built into the pages, so set it before deploying. Without it, the
// site offers email instead.
export const SUPPORT_EMAIL = "contact@speednetrdc.com";

/** A wa.me link with a pre-filled message, or null when no number is configured. */
export function whatsappUrl(message: string): string | null {
  const digits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/** Our official social accounts (footer icons and the Organization structured data). */
export const SOCIAL_LINKS = [
  { network: "Instagram", href: "https://www.instagram.com/speednet.be/" },
  { network: "Facebook", href: "https://www.facebook.com/profile.php?id=61597439006174" },
  { network: "TikTok", href: "https://www.tiktok.com/@speednetrdc" },
] as const;

export type SocialNetwork = (typeof SOCIAL_LINKS)[number]["network"];

/** The support phone shown on the site (WhatsApp). */
export const SUPPORT_PHONE = "+32 483 17 32 16";

/** A wa.me link for the support phone, with the configured number when there is one. */
export function supportWhatsappUrl(message: string): string {
  return whatsappUrl(message) ?? `https://wa.me/${SUPPORT_PHONE.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}
