export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://speednetrdc.com";

/** The picture shown when a page is shared (Facebook, WhatsApp, Instagram, X): public/og-image.jpg, 1200x630. */
export const SHARE_IMAGE = { url: `${SITE_URL}/og-image.jpg`, width: 1200, height: 630, alt: "SpeedNetRDC — eSIM data" };

/** A square logo for the Organization structured data: public/logo.png, 512x512. */
export const LOGO_URL = `${SITE_URL}/logo.png`;
