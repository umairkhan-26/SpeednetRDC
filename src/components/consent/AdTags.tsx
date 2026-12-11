"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { readConsentCookie, subscribeConsent } from "@/lib/consent";
import { loadGoogleTag } from "@/lib/tracking/google";
import { tikTokPageView } from "@/lib/tracking/tiktok";

/**
 * Loads the Google tag (cookieless until Google is accepted, see
 * src/lib/tracking/google.ts) and, once accepted, the TikTok Pixel; passes
 * consent changes to the Google tag and counts TikTok page views.
 */
export default function AdTags() {
  const pathname = usePathname();
  // The choice lives in a browser cookie; on the server nothing is known yet.
  const consent = useSyncExternalStore(subscribeConsent, readConsentCookie, () => null);

  useEffect(() => {
    // Nothing without an ID or on a private page; TikTok also waits for consent.
    loadGoogleTag();
    tikTokPageView();
  }, [consent, pathname]);

  return null;
}
