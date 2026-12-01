// The "write a review" link of our Google Business Profile, from
// GOOGLE_REVIEW_URL (Google Business Profile → "Ask for reviews" → copy the
// link). Without it, emails and pages ask for a website review only.

const GOOGLE_HOSTS = ["g.page", "search.google.com", "www.google.com", "google.com", "maps.google.com", "maps.app.goo.gl"];

/** null when unset, or when the value isn't an https Google address. */
export function googleReviewUrl(): string | null {
  const raw = process.env.GOOGLE_REVIEW_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && GOOGLE_HOSTS.includes(url.hostname) ? url.toString() : null;
  } catch {
    return null;
  }
}
