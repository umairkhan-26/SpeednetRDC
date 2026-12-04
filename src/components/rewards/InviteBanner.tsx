"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Gift, X } from "lucide-react";
import { normalizeReferralCode } from "@/lib/rewards/rules";
import { saveReferralCode } from "./referral-storage";

/** Someone who arrives through a friend's link (?ref=CODE) is told about their discount. */
export default function InviteBanner() {
  const t = useTranslations("rewards.banner");
  const [show, setShow] = useState(false);

  useEffect(() => {
    const code = normalizeReferralCode(new URLSearchParams(window.location.search).get("ref"));
    if (!code) return;
    saveReferralCode(code);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
    setShow(true);
  }, []);

  if (!show) return null;
  return (
    <div role="status" className="flex items-center justify-center gap-3 bg-ink px-4 py-2.5 text-sm text-white">
      <Gift className="size-4 shrink-0 text-orange" />
      <p>{t("text")}</p>
      <button type="button" onClick={() => setShow(false)} aria-label={t("close")} className="shrink-0 rounded-full p-1 hover:bg-white/10">
        <X className="size-4" />
      </button>
    </div>
  );
}
