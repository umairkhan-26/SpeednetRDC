"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { isValidEmail } from "@/lib/validation";

/** "Email me offers": unticked, optional, and confirmed by email afterwards. */
export default function OffersSignup({ planIds, defaultEmail = "", className = "" }: { planIds: string[]; defaultEmail?: string; className?: string }) {
  const t = useTranslations("offers.signup");
  const locale = useLocale();
  const [ticked, setTicked] = useState(false);
  const [typed, setTyped] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "sending" | "done" | "invalid" | "error">("idle");
  const email = typed ?? defaultEmail;

  async function submit() {
    if (!isValidEmail(email.trim())) return setState("invalid");
    setState("sending");
    try {
      const response = await fetch("/api/offers/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale, planIds, consent: true }),
      });
      setState(response.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className={`rounded-xl border border-line bg-white p-4 text-sm text-ink ${className}`}>
        {t("done")}
      </p>
    );
  }

  return (
    <div className={`rounded-xl border border-line bg-white p-4 text-sm ${className}`}>
      <label className="flex items-start gap-2.5 text-ink">
        <input type="checkbox" checked={ticked} onChange={(e) => setTicked(e.target.checked)} className="mt-0.5 size-4 accent-orange" />
        <span>{t("label")}</span>
      </label>
      {ticked && (
        <div className="mt-3 space-y-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setTyped(e.target.value)}
            // Enter must not submit the checkout form this may sit inside.
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void submit();
              }
            }}
            placeholder={t("email")}
            aria-label={t("email")}
            autoComplete="email"
            dir="ltr"
            className="w-full rounded-lg border border-line px-3 py-2 text-ink outline-none focus:border-orange"
          />
          <button type="button" onClick={() => void submit()} disabled={state === "sending"} className="rounded-full bg-ink px-4 py-2 font-semibold text-white hover:bg-orange disabled:opacity-60">
            {t("button")}
          </button>
          {(state === "invalid" || state === "error") && (
            <p role="alert" className="font-medium text-red-700">
              {t(state)}
            </p>
          )}
          <p className="text-xs text-muted">
            {t("note")}{" "}
            <Link href="/privacy" target="_blank" className="underline">
              {t("privacy")}
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}
