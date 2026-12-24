// How customers reach us. The phone number lives only here: the header, the
// home page and every WhatsApp link read it.
export const SUPPORT_EMAIL = "contact@speednetrdc.com";

/** The support phone shown on the site (WhatsApp). */
export const SUPPORT_PHONE = "+32 465 18 24 70";

/** A wa.me link to the support phone with a pre-filled message. */
export function whatsappUrl(message: string): string {
  return `https://wa.me/${SUPPORT_PHONE.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

/** Our official social accounts (footer icons and the Organization structured data). */
export const SOCIAL_LINKS = [
  { network: "Instagram", href: "https://www.instagram.com/speednet.be/" },
  { network: "Facebook", href: "https://www.facebook.com/profile.php?id=61597439006174" },
  { network: "TikTok", href: "https://www.tiktok.com/@speednetrdc" },
] as const;

export type SocialNetwork = (typeof SOCIAL_LINKS)[number]["network"];
