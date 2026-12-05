"use client";

import { useState, useTransition } from "react";
import { offerLinkAction } from "@/lib/offers/actions";

export default function OfferButton({ token, question, button, done, error }: { token: string; question: string; button: string; done: string; error: string }) {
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
          {error}
        </p>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            try {
              setState((await offerLinkAction(token)).ok ? "done" : "error");
            } catch {
              setState("error");
            }
          })
        }
        className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange disabled:opacity-60"
      >
        {button}
      </button>
    </div>
  );
}
