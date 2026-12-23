"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { stopReviewEmailsAction } from "@/lib/reviews/actions";
import { stopCoinEmailsAction } from "@/lib/rewards/actions";

export default function StopEmails({ token, question, done, coins }: { token: string; question: string; done: string; coins: boolean }) {
  const t = useTranslations("reviews.stop");
  const [state, setState] = useState<"ask" | "done" | "error">("ask");
  const [pending, startTransition] = useTransition();

  if (state === "done") {
    return (
      <p role="status" className="mt-4 rounded-2xl border border-line bg-white p-5 text-sm text-ink">
        {done}
      </p>
    );
  }

  return (
    <div className="mt-4 space-y-4 rounded-2xl border border-line bg-white p-5">
      <p className="break-words text-sm text-ink">{question}</p>
      {state === "error" && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {t("error")}
        </p>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            try {
              setState((await (coins ? stopCoinEmailsAction : stopReviewEmailsAction)(token)).ok ? "done" : "error");
            } catch {
              setState("error");
            }
          })
        }
        className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange disabled:opacity-60"
      >
        {t("button")}
      </button>
    </div>
  );
}
