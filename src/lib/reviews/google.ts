// The link people use to leave a Google review. GOOGLE_REVIEW_URL (Google
// Business Profile → "Ask for reviews" → copy the link) wins when it is set.
// Until then the emails use our Google listing's search page, where the
// listing has its own "Write a review" button.

const GOOGLE_HOSTS = ["g.page", "search.google.com", "www.google.com", "google.com", "maps.google.com", "maps.app.goo.gl"];

const FALLBACK = "https://www.google.com/search?q=speednetrdc";

/** An https Google address: the configured one, or our listing's search page. */
export function googleReviewUrl(): string {
  const raw = process.env.GOOGLE_REVIEW_URL?.trim();
  if (raw) {
    try {
      const url = new URL(raw);
      if (url.protocol === "https:" && GOOGLE_HOSTS.includes(url.hostname)) return url.toString();
    } catch {
      // fall through to the default
    }
  }
  return FALLBACK;
}

/** True once GOOGLE_REVIEW_URL holds a direct "write a review" link. */
export function hasDirectGoogleLink(): boolean {
  return googleReviewUrl() !== FALLBACK;
}
