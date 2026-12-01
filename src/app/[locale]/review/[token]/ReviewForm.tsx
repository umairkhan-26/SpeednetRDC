"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CheckCircle2, ExternalLink, Star } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { submitReviewAction } from "@/lib/reviews/actions";
import { MAX_COMMENT, MAX_NAME, MIN_COMMENT, MIN_NAME } from "@/lib/reviews/rules";

const FIELD = "mt-1.5 w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange";

export default function ReviewForm({
  token,
  already,
  defaultName,
  googleUrl,
  showPrivacy,
}: {
  token: string;
  already: boolean;
  defaultName: string;
  googleUrl: string | null;
  showPrivacy: boolean;
}) {
  const t = useTranslations("reviews");
  const locale = useLocale();
  const [rating, setRating] = useState(0);
  const [name, setName] = useState(defaultName);
  const [comment, setComment] = useState("");
  const [done, setDone] = useState<"sent" | "already" | null>(already ? "already" : null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  // The same Google link for everyone, whatever they rated.
  const google = googleUrl && (
    <div className="mt-5 border-t border-line pt-5">
      <p className="text-sm text-muted">{t("form.googleText")}</p>
      <a
        href={googleUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex items-center gap-2 rounded-full border-2 border-orange px-5 py-2.5 text-sm font-semibold text-orange hover:bg-orange/5"
      >
        {t("form.googleButton")}
        <ExternalLink aria-hidden className="size-4" />
      </a>
    </div>
  );

  if (done) {
    return (
      <div role="status" className="mt-6 rounded-2xl border border-line bg-white p-5">
        <p className="flex items-center gap-2 text-lg font-bold text-ink">
          <CheckCircle2 aria-hidden className="size-6 shrink-0 text-emerald-600" />
          {done === "sent" ? t("form.thanksTitle") : t("form.alreadyTitle")}
        </p>
        {done === "sent" && <p className="mt-2 text-sm text-muted">{t("form.thanksText")}</p>}
        {google}
      </div>
    );
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!rating || comment.trim().length < MIN_COMMENT || name.trim().length < MIN_NAME) {
      setError(t("form.errorInvalid"));
      return;
    }
    startTransition(async () => {
      try {
        const result = await submitReviewAction({ token, rating, comment, name, locale });
        if (result.ok) setDone("sent");
        else if (result.error === "errorAlready") setDone("already");
        else setError(t(`form.${result.error}`));
      } catch {
        setError(t("form.errorFailed"));
      }
    });
  }

  return (
    <form onSubmit={submit} noValidate className="mt-6 space-y-5 rounded-2xl border border-line bg-white p-5">
      <fieldset>
        <legend className="text-sm font-semibold text-ink">{t("form.rating")}</legend>
        <div className="mt-2 flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer rounded-md p-1 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-orange">
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="sr-only" />
              <span className="sr-only">{t("stars", { rating: n })}</span>
              <Star aria-hidden className={`size-9 ${n <= rating ? "fill-amber-400 text-amber-400" : "fill-transparent text-ink/30"}`} />
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block text-sm font-semibold text-ink">
        {t("form.comment")}
        <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={MAX_COMMENT} rows={5} dir="auto" className={FIELD} />
        <span className="mt-1 block text-xs font-normal text-muted">{t("form.commentHint", { min: MIN_COMMENT })}</span>
      </label>

      <label className="block text-sm font-semibold text-ink">
        {t("form.name")}
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={MAX_NAME} dir="auto" autoComplete="given-name" className={FIELD} />
        <span className="mt-1 block text-xs font-normal text-muted">{t("form.nameHint")}</span>
      </label>

      <p className="text-xs text-muted">
        {t("form.publish")}{" "}
        <Link href="/reviews#rules" className="font-semibold text-orange hover:underline">
          {t("rulesTitle")}
        </Link>
        {showPrivacy && (
          <>
            {" · "}
            <Link href="/privacy" className="font-semibold text-orange hover:underline">
              {t("form.privacy")}
            </Link>
          </>
        )}
      </p>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      <button type="submit" disabled={pending} className="w-full rounded-full bg-orange px-5 py-3 text-sm font-semibold text-white hover:bg-orange-soft disabled:opacity-60">
        {pending ? t("form.sending") : t("form.send")}
      </button>
    </form>
  );
}
