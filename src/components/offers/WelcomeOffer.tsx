"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { consentChoice, readConsentCookie, subscribeConsent } from "@/lib/consent";
import { enabledVendors } from "@/lib/tracking/vendors";
import { isValidEmail } from "@/lib/validation";

const STORAGE_KEY = "snrdc_welcome";
const SHOW_AFTER_MS = 8000;
const ASK_AGAIN_DAYS = 14;
/** Pages where the pop-up would get in the way. */
const QUIET_PAGES = ["/checkout", "/cart", "/offers", "/unsubscribe", "/order", "/login", "/account"];
/** A plan's own page: the visitor is about to buy, so nothing may cover the button. */
const PLAN_PAGE = /\/plans\/[^/]+$/;

/** True when this visitor already signed up or closed the pop-up recently. */
function alreadyAnswered(): boolean {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return false;
    if (saved === "done") return true;
    return Date.now() - Number(saved) < ASK_AGAIN_DAYS * 86_400_000;
  } catch {
    return false;
  }
}

function remember(value: string) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Not remembered: it may show again next visit.
  }
}

/**
 * "10% off your first eSIM" pop-up. It signs people up for offer emails through
 * the same double opt-in as everywhere else; the code is emailed once they
 * confirm. It waits until the cookie banner has been answered and stays off
 * plan pages, the cart, checkout and account pages. On a phone it starts as a
 * small bar and only fills the screen when tapped.
 */
export default function WelcomeOffer() {
  const t = useTranslations("offers.welcome");
  const locale = useLocale();
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribeConsent, readConsentCookie, () => "unknown" as const);
  const bannerOpen = consent !== "unknown" && consentChoice(consent) === null && enabledVendors().length > 0;
  const [ready, setReady] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "invalid" | "error">("idle");
  const inputRef = useRef<HTMLInputElement>(null);
  const quiet = PLAN_PAGE.test(pathname) || QUIET_PAGES.some((page) => pathname === page || pathname.startsWith(`${page}/`));

  useEffect(() => {
    if (alreadyAnswered()) return;
    const timer = window.setTimeout(() => {
      if (window.matchMedia("(min-width: 640px)").matches) setExpanded(true);
      setReady(true);
    }, SHOW_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, []);

  const open = ready && !bannerOpen && !quiet && !dismissed;

  useEffect(() => {
    if (!open || !expanded) return;
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, expanded]);

  function close() {
    if (state !== "done") remember(String(Date.now()));
    setDismissed(true);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!isValidEmail(email.trim())) return setState("invalid");
    setState("sending");
    try {
      const response = await fetch("/api/offers/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale, planIds: [], consent: true }),
      });
      if (response.ok) remember("done");
      setState(response.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (!open) return null;

  if (!expanded) {
    // Above the chat bubble and the snow button.
    return (
      <div className="fixed inset-x-3 bottom-24 z-[45] flex items-center rounded-2xl bg-ink text-white shadow-2xl">
        <button type="button" onClick={() => setExpanded(true)} className="flex min-w-0 flex-1 items-center gap-3 py-3 ps-3 text-start text-sm font-semibold">
          <span className="shrink-0 rounded-full bg-orange px-2.5 py-1 text-xs font-bold">−10%</span>
          <span className="min-w-0">{t("title")}</span>
        </button>
        <button type="button" onClick={close} aria-label={t("close")} className="grid size-11 shrink-0 place-items-center text-xl text-white/70 hover:text-white">
          ×
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-offer-title"
        onClick={(event) => event.stopPropagation()}
        className="relative w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
      >
        <button type="button" onClick={close} aria-label={t("close")} className="absolute end-3 top-3 grid size-9 place-items-center rounded-full text-xl text-muted hover:bg-panel hover:text-ink">
          ×
        </button>
        <p className="inline-block rounded-full bg-orange px-3 py-1 text-sm font-bold text-white">−10%</p>
        <h2 id="welcome-offer-title" className="mt-3 text-2xl font-bold text-ink">
          {t("title")}
        </h2>
        {state === "done" ? (
          <>
            <p role="status" className="mt-3 text-ink">
              {t("done")}
            </p>
            <button type="button" onClick={close} className="mt-5 rounded-full bg-ink px-5 py-2.5 font-semibold text-white hover:bg-orange">
              {t("close")}
            </button>
          </>
        ) : (
          <form onSubmit={submit} className="mt-3" noValidate>
            <p className="text-muted">{t("text")}</p>
            <input
              ref={inputRef}
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t("email")}
              aria-label={t("email")}
              autoComplete="email"
              dir="ltr"
              className="mt-4 w-full rounded-xl border border-line px-4 py-3 text-ink outline-none focus:border-orange"
            />
            {(state === "invalid" || state === "error") && (
              <p role="alert" className="mt-2 text-sm font-medium text-red-700">
                {t(state)}
              </p>
            )}
            <button type="submit" disabled={state === "sending"} className="mt-3 w-full rounded-full bg-orange px-5 py-3 font-bold text-white hover:bg-orange-soft disabled:opacity-60">
              {t("button")}
            </button>
            <button type="button" onClick={close} className="mt-2 w-full rounded-full px-5 py-2 text-sm font-medium text-muted hover:text-ink">
              {t("noThanks")}
            </button>
            <p className="mt-3 text-xs text-muted">
              {t("note")}{" "}
              <Link href="/privacy" target="_blank" className="underline">
                {t("privacy")}
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
