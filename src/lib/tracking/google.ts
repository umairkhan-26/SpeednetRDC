// Google tag (Google Analytics 4 and Google Ads) in the browser, in Google's
// "advanced" Consent Mode v2: the tag loads on every public page, never on a
// private one. Until the visitor accepts cookies naming Google, every consent
// signal is "denied": the tag sets no cookies and sends only cookieless pings
// (with ad click identifiers redacted), which Google uses to estimate
// conversions it cannot see. Accepting switches the signals to "granted";
// rejecting later switches them back. Browser-only.

import { hasConsent } from "@/lib/consent";
import { trackingBlocked } from "./private-pages";
import { addTrackingScript } from "./scripts";
import { GA_ID, GOOGLE_ADS_ID, GOOGLE_ADS_PURCHASE_LABEL } from "./vendors";
import type { TrackedItem, TrackedPurchase } from "./types";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const CONSENT_SIGNALS = ["ad_storage", "analytics_storage", "ad_user_data", "ad_personalization"] as const;
const signals = (state: "granted" | "denied") => Object.fromEntries(CONSENT_SIGNALS.map((name) => [name, state]));

/** True when the Google tag is switched on (an ID is set). It then runs whatever the visitor chose. */
export function googleTagEnabled(): boolean {
  return Boolean(GA_ID || GOOGLE_ADS_ID);
}

function mayLoad(): boolean {
  return googleTagEnabled() && !trackingBlocked();
}

// The consent state last passed to the tag on this page.
let appliedConsent: "granted" | "denied" | null = null;

/** Passes the visitor's current choice to the tag, when it changed. */
function syncConsent(): void {
  const state = hasConsent("google") ? "granted" : "denied";
  if (state === appliedConsent) return;
  window.gtag?.("consent", "update", signals(state));
  appliedConsent = state;
}

/**
 * Loads the Google tag once and keeps its consent state in step with the
 * visitor's choice; true when events can be sent (cookieless until accepted).
 * The tag counts page views itself, including page changes inside the site, so
 * none are sent here.
 */
export function loadGoogleTag(): boolean {
  if (!mayLoad()) return false;
  if (!window.gtag) {
    const dataLayer = (window.dataLayer = window.dataLayer ?? []);
    // Google's tag only understands the "arguments" object itself, not an array.
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      dataLayer.push(arguments);
    };
    // Consent Mode v2: everything starts refused, before anything else is sent.
    window.gtag("consent", "default", signals("denied"));
    appliedConsent = "denied";
    // While ad cookies are refused, leave ad click identifiers out of the pings.
    window.gtag("set", "ads_data_redaction", true);
    window.gtag("js", new Date());
    if (GA_ID) window.gtag("config", GA_ID);
    if (GOOGLE_ADS_ID) window.gtag("config", GOOGLE_ADS_ID);
    addTrackingScript(`https://www.googletagmanager.com/gtag/js?id=${GA_ID || GOOGLE_ADS_ID}`);
  }
  syncConsent();
  return true;
}

const googleItem = (item: TrackedItem) => ({ item_id: item.contentId, item_name: item.contentName, price: item.value, quantity: 1 });

export function googleBeginCheckout(item: TrackedItem): void {
  if (!loadGoogleTag()) return;
  window.gtag?.("event", "begin_checkout", { value: item.value, currency: item.currency, items: [googleItem(item)] });
}

/** Sends the purchase to Analytics and, with an ID and label set, as the Google Ads conversion. True when sent. */
export function googlePurchase(purchase: TrackedPurchase): boolean {
  if (!loadGoogleTag()) return false;
  const order = { transaction_id: purchase.transactionId, value: purchase.value, currency: purchase.currency };
  if (GA_ID) window.gtag?.("event", "purchase", { ...order, items: [googleItem(purchase)], send_to: GA_ID });
  if (GOOGLE_ADS_ID && GOOGLE_ADS_PURCHASE_LABEL) {
    window.gtag?.("event", "conversion", { ...order, send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_PURCHASE_LABEL}` });
  }
  return true;
}
