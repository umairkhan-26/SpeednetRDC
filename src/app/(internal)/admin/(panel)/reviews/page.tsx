import Link from "next/link";
import { requireAdminSession } from "@/lib/staff/auth";
import { getAdminT } from "@/i18n/admin";
import { adminDateLocale } from "@/i18n/admin-locale";
import { hasLocale } from "next-intl";
import { LOCALE_LABELS, routing } from "@/i18n/routing";
import { isEmailConfigured } from "@/lib/email/send";
import { hideReviewAction, publishReviewAction, replyToReviewAction, sendManualEmailsAction, sendReviewRequestsAction, sendTestReviewEmailAction } from "@/lib/reviews/admin-actions";
import { hasDirectGoogleLink } from "@/lib/reviews/google";
import { BUYER_LIST_LIMIT, countReviewsByStatus, getRequestStats, listBuyers, listRequestCandidates, listReviewsForAdmin } from "@/lib/reviews/repository";
import { MANUAL_SEND_LIMIT } from "@/lib/reviews/manual";
import { issuesEmail } from "@/lib/email/customer-emails";
import { getAppUrl } from "@/lib/checkout/stripe";
import CustomerEmailForm, { type BuyerView } from "./CustomerEmailForm";
import { sampleReviewEmail } from "@/lib/reviews/request";
import { HIDE_REASONS, MAX_REPLY, REQUEST_BATCH_SIZE, type ReviewStatus } from "@/lib/reviews/rules";
import { reviewToken } from "@/lib/reviews/tokens";
import Stars from "@/components/reviews/Stars";

const TABS: ReviewStatus[] = ["pending", "approved", "hidden"];

const CARD = "rounded-2xl border border-line bg-white p-5";
const PRIMARY = "rounded-full bg-orange px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-soft disabled:opacity-50";
const SECONDARY = "rounded-full border border-ink/20 px-4 py-2 text-sm font-semibold text-ink hover:bg-ink/5";
const FIELD = "rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-orange";

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; leaveOut?: string; lang?: string; sent?: string; failed?: string; test?: string; q?: string; mailed?: string; mfailed?: string; mskipped?: string; need?: string }>;
}) {
  await requireAdminSession();
  const params = await searchParams;
  const tab: ReviewStatus = TABS.includes(params.status as ReviewStatus) ? (params.status as ReviewStatus) : "pending";
  const leaveOut = params.leaveOut !== "no";
  const previewLocale = hasLocale(routing.locales, params.lang) ? params.lang : routing.defaultLocale;

  const t = await getAdminT();
  const s = (key: string, values?: Record<string, string | number>) => t(`reviews.${key}`, values);
  const fmt = (iso: string) => new Date(iso).toLocaleDateString(adminDateLocale(t.locale), { day: "2-digit", month: "short", year: "numeric" });

  const search = typeof params.q === "string" ? params.q : "";
  const [reviews, counts, candidates, stats, buyerRows] = await Promise.all([
    listReviewsForAdmin(tab),
    countReviewsByStatus(),
    listRequestCandidates(leaveOut),
    getRequestStats(),
    listBuyers(search),
  ]);
  const regions = new Intl.DisplayNames([adminDateLocale(t.locale)], { type: "region" });
  const shortDate = (iso: string | undefined) => (iso ? new Date(iso).toLocaleDateString(adminDateLocale(t.locale), { day: "2-digit", month: "short" }) : null);
  const buyers: BuyerView[] = buyerRows.map((b) => ({
    orderId: b.orderId,
    name: b.customerName,
    email: b.email,
    plan: b.planName,
    country: b.billingCountry ? (regions.of(b.billingCountry.toUpperCase()) ?? b.billingCountry) : "—",
    language: hasLocale(routing.locales, b.locale) ? LOCALE_LABELS[b.locale] : LOCALE_LABELS[routing.defaultLocale],
    bought: fmt(b.createdAt),
    reviewed: b.reviewed,
    optedOut: b.optedOut,
    lastReview: shortDate(b.lastSent.review),
    lastIssues: shortDate(b.lastSent.issues),
    lastCustom: shortDate(b.lastSent.custom),
  }));
  const issuesPreview = issuesEmail({ locale: previewLocale, customerName: "Alex", planName: "Turkey 1GB / 7 Days", orderNumber: 1000, isSimCard: false, supportUrl: `${getAppUrl()}/${previewLocale}/help` });
  const preview = await sampleReviewEmail(previewLocale, "Alex");
  const emailReady = isEmailConfigured();
  const linksReady = reviewToken(1) !== null;
  const batch = Math.min(candidates.length, REQUEST_BATCH_SIZE);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">{s("title")}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">{s("subtitle")}</p>
      </div>

      <section className={`${CARD} space-y-4`}>
        <div>
          <h2 className="text-lg font-bold text-ink">{s("request.title")}</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">{s("request.explain")}</p>
        </div>

        {params.sent !== undefined && (
          <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
            {s("request.result", { sent: Number(params.sent) || 0, failed: Number(params.failed) || 0 })}
          </p>
        )}
        {!emailReady && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{s("request.emailOff")}</p>}
        {!linksReady && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{s("request.secretMissing")}</p>}
        <p className={`rounded-xl px-4 py-3 text-sm ${hasDirectGoogleLink() ? "bg-green-50 text-green-800" : "bg-orange/10 text-ink"}`}>
          {hasDirectGoogleLink() ? s("request.googleSet") : s("request.googleMissing")}
        </p>

        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1 text-sm">
          <p className="text-lg font-bold text-ink">{s("request.eligible", { count: candidates.length })}</p>
          <p className="text-muted">{s("request.asked", { count: stats.asked })}</p>
          <p className="text-muted">{s("request.optedOut", { count: stats.optedOut })}</p>
        </div>

        <div className="text-sm">
          <Link
            href={`/admin/reviews?leaveOut=${leaveOut ? "no" : "yes"}&lang=${previewLocale}`}
            scroll={false}
            role="checkbox"
            aria-checked={leaveOut}
            className="inline-flex items-start gap-2 text-ink"
          >
            <span aria-hidden className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border text-[11px] ${leaveOut ? "border-orange bg-orange text-white" : "border-ink/30 bg-white"}`}>
              {leaveOut ? "✓" : ""}
            </span>
            <span>{s("request.leaveOut")}</span>
          </Link>
        </div>

        {candidates.length === 0 ? (
          <p className="text-sm text-muted">{s("request.nobody")}</p>
        ) : (
          <form action={sendReviewRequestsAction} className="flex flex-wrap items-center gap-4">
            <input type="hidden" name="leaveOut" value={leaveOut ? "yes" : "no"} />
            <label className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="confirm" value="yes" required className="size-4 accent-orange" />
              {s("request.confirm", { count: batch })}
            </label>
            <button type="submit" disabled={!emailReady || !linksReady} className={PRIMARY}>
              {s("request.send", { count: batch })}
            </button>
          </form>
        )}

        <details className="rounded-xl border border-line bg-cream p-4" open={params.lang !== undefined && params.sent === undefined}>
          <summary className="cursor-pointer text-sm font-semibold text-ink">{s("request.preview")}</summary>
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap gap-2">
              {routing.locales.map((l) => (
                <Link
                  key={l}
                  href={`/admin/reviews?lang=${l}&leaveOut=${leaveOut ? "yes" : "no"}`}
                  scroll={false}
                  className={`rounded-full px-3 py-1 text-xs font-medium ${l === previewLocale ? "bg-ink text-white" : "border border-line bg-white text-ink"}`}
                >
                  {LOCALE_LABELS[l]}
                </Link>
              ))}
            </div>
            <p className="text-sm text-ink" dir="auto">
              <span className="text-muted">{s("request.subject")}</span> {preview.subject}
            </p>
            <iframe title={s("request.preview")} srcDoc={preview.html} sandbox="" className="h-[480px] w-full rounded-lg border border-line bg-white" />
            <form action={sendTestReviewEmailAction} className="flex flex-wrap items-center gap-3">
              <input type="hidden" name="locale" value={previewLocale} />
              <button type="submit" disabled={!emailReady} className={SECONDARY}>
                {s("request.sendTest")}
              </button>
              {params.test === "ok" && <p className="text-sm text-green-700">{s("request.testSent")}</p>}
              {params.test === "failed" && <p className="text-sm text-red-700">{s("request.testFailed")}</p>}
            </form>
          </div>
        </details>
      </section>

      <section id="customer-emails" className={`${CARD} scroll-mt-24 space-y-4`}>
        <div>
          <h2 className="text-lg font-bold text-ink">{t("customerEmails.title")}</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">{t("customerEmails.explain", { limit: MANUAL_SEND_LIMIT })}</p>
        </div>
        {params.mailed !== undefined && (
          <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
            {params.need === "custom" ? t("customerEmails.needCustom") : t("customerEmails.result", { sent: Number(params.mailed) || 0, failed: Number(params.mfailed) || 0, skipped: Number(params.mskipped) || 0 })}
          </p>
        )}
        <form method="get" className="flex flex-wrap items-center gap-3">
          <input type="search" name="q" defaultValue={search} placeholder={t("customerEmails.searchPlaceholder")} className={`${FIELD} w-full max-w-md`} />
          <button type="submit" className={SECONDARY}>
            {t("orders.search")}
          </button>
        </form>
        <p className="text-xs text-muted">{buyers.length === BUYER_LIST_LIMIT ? t("customerEmails.limit", { limit: BUYER_LIST_LIMIT }) : t("customerEmails.count", { count: buyers.length })}</p>
        <CustomerEmailForm buyers={buyers} action={sendManualEmailsAction} emailReady={emailReady} limit={MANUAL_SEND_LIMIT} />
        <details className="rounded-xl border border-line bg-cream p-4">
          <summary className="cursor-pointer text-sm font-semibold text-ink">{t("customerEmails.previewIssues")}</summary>
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap gap-2">
              {routing.locales.map((l) => (
                <Link key={l} href={`/admin/reviews?lang=${l}&leaveOut=${leaveOut ? "yes" : "no"}#customer-emails`} scroll={false} className={`rounded-full px-3 py-1 text-xs font-medium ${l === previewLocale ? "bg-ink text-white" : "border border-line bg-white text-ink"}`}>
                  {LOCALE_LABELS[l]}
                </Link>
              ))}
            </div>
            <p className="text-sm text-ink" dir="auto">
              <span className="text-muted">{s("request.subject")}</span> {issuesPreview.subject}
            </p>
            <iframe title={t("customerEmails.previewIssues")} srcDoc={issuesPreview.html} sandbox="" className="h-[420px] w-full rounded-lg border border-line bg-white" />
          </div>
        </details>
      </section>

      <div className="flex flex-wrap gap-2">
        {TABS.map((status) => (
          <Link
            key={status}
            href={status === "pending" ? "/admin/reviews" : `/admin/reviews?status=${status}`}
            className={`rounded-full px-4 py-1.5 text-sm font-medium ${tab === status ? "bg-ink text-white" : "border border-line bg-white text-ink hover:bg-ink/5"}`}
          >
            {s(`tabs.${status}`)} ({counts[status]})
          </Link>
        ))}
      </div>

      {reviews.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-line bg-white py-14 text-center text-sm text-muted">{s("empty")}</p>
      ) : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review.id} className={`${CARD} space-y-3`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Stars rating={review.rating} label={s("stars", { rating: review.rating })} />
                <p className="text-xs text-muted">{fmt(review.createdAt)}</p>
              </div>
              <p dir="auto" className="whitespace-pre-wrap text-sm text-ink">
                {review.comment}
              </p>
              <p className="text-xs text-muted">
                <span dir="auto" className="font-semibold text-ink">
                  {review.displayName}
                </span>{" "}
                · ORD-{review.orderId} · {review.planName} · {review.customerName} ({review.customerEmail})
              </p>
              {review.status === "hidden" && review.hiddenReason && (
                <p className="text-xs font-medium text-red-700">{s(`reasons.${review.hiddenReason}`)}</p>
              )}

              <div className="flex flex-wrap items-center gap-3 border-t border-line pt-3">
                {review.status !== "approved" && (
                  <form action={publishReviewAction}>
                    <input type="hidden" name="reviewId" value={review.id} />
                    <button type="submit" className={PRIMARY}>
                      {s("publish")}
                    </button>
                  </form>
                )}
                {review.status !== "hidden" && (
                  <form action={hideReviewAction} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="reviewId" value={review.id} />
                    <select name="reason" required defaultValue="" aria-label={s("reason")} className={FIELD}>
                      <option value="" disabled>
                        {s("reason")}
                      </option>
                      {HIDE_REASONS.map((reason) => (
                        <option key={reason} value={reason}>
                          {s(`reasons.${reason}`)}
                        </option>
                      ))}
                    </select>
                    <button type="submit" className={SECONDARY}>
                      {s("hide")}
                    </button>
                  </form>
                )}
              </div>

              <form action={replyToReviewAction} className="space-y-2">
                <input type="hidden" name="reviewId" value={review.id} />
                <textarea name="reply" defaultValue={review.reply ?? ""} maxLength={MAX_REPLY} rows={2} dir="auto" placeholder={s("replyPlaceholder")} aria-label={s("replyPlaceholder")} className={`${FIELD} w-full`} />
                <div className="flex flex-wrap items-center gap-3">
                  <button type="submit" className={SECONDARY}>
                    {s("saveReply")}
                  </button>
                  <p className="text-xs text-muted">{s("replyNote")}</p>
                </div>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
