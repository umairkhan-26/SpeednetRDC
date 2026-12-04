import { normalizeReferralCode } from "@/lib/rewards/rules";

// The invite code a visitor arrived with, kept until they order.
const KEY = "snrdc-ref";

export function saveReferralCode(code: string): void {
  try {
    localStorage.setItem(KEY, code);
  } catch {
    // Without storage the invite only lasts as long as this page.
  }
}

export function storedReferralCode(): string | null {
  try {
    return normalizeReferralCode(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}
