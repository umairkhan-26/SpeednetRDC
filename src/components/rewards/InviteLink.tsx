"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Copy, MessageCircle } from "lucide-react";

/** The customer's invite link, with "Copy" and "Share on WhatsApp". `compact` puts them on one line when there is room. */
export default function InviteLink({ url, compact = false }: { url: string; compact?: boolean }) {
  const t = useTranslations("rewards.invite");
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // The link stays selectable.
    }
  }

  return (
    <div className={compact ? "mt-2 flex flex-col gap-2 sm:flex-row sm:items-center" : "mt-3"}>
      <p dir="ltr" className={`select-all break-all rounded-xl border border-line bg-cream px-3 py-2 text-sm text-ink ${compact ? "min-w-0 flex-1" : ""}`}>
        {url}
      </p>
      <div className={`flex flex-wrap gap-2 ${compact ? "" : "mt-2"}`}>
        <button type="button" onClick={() => void copy()} className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-4 py-2 text-sm font-semibold text-ink hover:bg-ink/5">
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
          {copied ? t("copied") : t("copy")}
        </button>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${t("shareText")} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-orange px-4 py-2 text-sm font-semibold text-white hover:bg-orange-soft"
        >
          <MessageCircle className="size-4" />
          {t("whatsapp")}
        </a>
      </div>
    </div>
  );
}
