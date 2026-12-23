import type { Metadata } from "next";
import type { ReactNode } from "react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { CheckCircle2, Clock, Package, ShieldAlert, Smartphone, Truck } from "lucide-react";
import { languageTag, formatTag } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { getOrderByAccessToken, type CheckoutOrder, type ShippingAddress } from "@/lib/checkout/orders-repository";
import { pendingAnswer } from "@/lib/physical-sim";
import { appleOneTapInstallUrl, supportsAppleOneTapInstall } from "@/lib/esim-install";
import { generateQrDataUrl } from "@/lib/qr";
import { isTopUpEnabled } from "@/lib/topup";
import { getPlanForOrder } from "@/data/plans";
import { coveredPlaces } from "@/lib/plan-coverage";
import { getNames } from "@/i18n/get-names";
import { canReview } from "@/lib/reviews/eligibility";
import { getReviewForOrder } from "@/lib/reviews/repository";
import { reviewToken } from "@/lib/reviews/tokens";
import RewardsCard from "@/components/rewards/RewardsCard";
import CongratsCard, { CongratsBanner, CongratsInvite, CONGRATS_HOURS } from "@/components/rewards/CongratsCard";
import { isRewardsEnabled } from "@/lib/rewards/repository";

// The URL token is the only thing protecting the activation code shown
// here: keep the page out of search engines, and never send it as a
// referrer when the customer follows a link off the page.
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    title: `${t("order")} — SpeedNetRDC`,
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  };
}

type T = Awaited<ReturnType<typeof getTranslations<"orderPage">>>;

function maskEmail(email: string, fallback: string): string {
  const [name, domain] = email.split("@");
  if (!domain) return fallback;
  return `${name.slice(0, 1)}***@${domain}`;
}

export default async function PrivateOrderPage({ params }: { params: Promise<{ token: string; locale: string }> }) {
  const { token, locale } = await params;
  const order = await getOrderByAccessToken(token);
  if (!order || order.status !== "completed") notFound();
  const t = await getTranslations({ locale, namespace: "orderPage" });
  // A new order gets the congratulations card in place of the two quieter ones.
  // eslint-disable-next-line react-hooks/purity -- a server page, rendered per request
  const fresh = Date.now() - new Date(order.createdAt).getTime() < CONGRATS_HOURS * 3_600_000;
  // Review (and, for older orders, coins): under the eSIM, above "where it works" when the page has that.
  const extras = fresh ? (
    <>
      <CongratsInvite order={order} locale={locale} />
      <CongratsCard order={order} locale={locale} />
    </>
  ) : (
    <>
      <LeaveReview order={order} locale={locale} />
      {isRewardsEnabled() && <RewardsCard email={order.customerEmail} locale={locale} orderId={order.id} />}
    </>
  );
  const showsCoverage = order.productType !== "physical_sim" && order.productType !== "topup" && order.provisioningStatus === "provisioned" && Boolean(order.lpaActivationCode);

  return (
    <div className="container-page max-w-3xl py-12">
      <p className="text-sm text-muted">
        {t("orderNumber", { id: order.id })} &middot; {order.productType === "physical_sim" ? t("sim.productName") : order.planName}
      </p>
      {fresh && <CongratsBanner order={order} locale={locale} />}
      {order.productType === "physical_sim" ? (
        <SimCardOrder order={order} locale={locale} t={t} />
      ) : order.productType === "topup" ? (
        <TopUpOrder order={order} locale={locale} t={t} />
      ) : order.provisioningStatus === "provisioned" && order.lpaActivationCode ? (
        <ReadyToInstall activationCode={order.lpaActivationCode} planId={order.planId} t={t} locale={locale} extras={extras} />
      ) : (
        <NotReadyYet order={order} t={t} />
      )}
      {!showsCoverage && extras}
    </div>
  );
}

async function ReadyToInstall({ activationCode, planId, t, locale, extras }: { activationCode: string; planId: string | null; t: T; locale: string; extras: ReactNode }) {
  const plan = planId ? getPlanForOrder(planId) : undefined;
  const names = await getNames(locale);
  const covered = (plan ? coveredPlaces(plan) : []).map((p) => names.country({ name: p.name, iso: p.iso ?? "" })).sort((a, b) => a.localeCompare(b, languageTag(locale)));
  const qr = await generateQrDataUrl(activationCode);
  // LPA:1$<SM-DP+ address>$<matching ID>
  const [, smdpAddress = "", matchingId = ""] = activationCode.replace(/^LPA:/, "").split("$");
  const oneTap = supportsAppleOneTapInstall((await headers()).get("user-agent"));

  return (
    <>
      <h1 className="mt-2 flex items-center gap-2 text-3xl font-light tracking-tight text-ink sm:text-4xl">
        <CheckCircle2 className="size-7 text-emerald-600" />
        {t("readyTitle")}
      </h1>
      <p className="mt-2 text-muted">{t("readyText")}</p>

      {oneTap && (
        <div className="mt-6 rounded-2xl border border-line bg-white p-5">
          <a
            href={appleOneTapInstallUrl(activationCode)}
            rel="noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange px-5 py-3.5 text-base font-semibold text-white hover:bg-orange/90"
          >
            <Smartphone className="size-5" />
            {t("installOnPhone")}
          </a>
          <p className="mt-3 text-sm text-muted">{t("installOnPhoneHint")}</p>
        </div>
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-[auto_1fr]">
        <div className="mx-auto rounded-2xl border border-line bg-white p-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- data: URL generated on the server */}
          <img src={qr} alt={t("qrAlt")} width={240} height={240} />
        </div>
        <div className="space-y-4 rounded-2xl border border-line bg-white p-5 text-sm">
          <p className="font-semibold text-ink">{t("scanTitle")}</p>
          <ol className="list-decimal space-y-1.5 ps-5 text-muted">
            <li>
              <span className="font-medium text-ink">iPhone:</span> {t("iphoneSteps")}
            </li>
            <li>
              <span className="font-medium text-ink">Android:</span> {t("androidSteps")}
            </li>
            <li>{t("roaming")}</li>
          </ol>
          <p className="text-muted">{t("wifi")}</p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-white p-5 text-sm">
        <p className="font-semibold text-ink">{t("manualTitle")}</p>
        <dl className="mt-3 space-y-2">
          <div>
            <dt className="text-muted">{t("smdpAddress")}</dt>
            <dd className="break-all font-mono text-ink">{smdpAddress}</dd>
          </div>
          <div>
            <dt className="text-muted">{t("activationCode")}</dt>
            <dd className="break-all font-mono text-ink">{matchingId}</dd>
          </div>
        </dl>
      </div>

      <p className="mt-6 flex items-start gap-2 rounded-xl bg-orange/5 px-4 py-3 text-sm text-ink">
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-orange" />
        {t("keepPrivate")}
      </p>
      {extras}
      {covered.length > 0 && (
        <div className="mt-6 rounded-2xl border border-line bg-white p-5 text-sm">
          <p className="font-semibold text-ink">{t("coverageTitle")}</p>
          <p className="mt-1 text-muted">{covered.length === 1 ? t("coverageTextSingle", { country: covered[0] }) : t("coverageText")}</p>
          {covered.length > 1 && <p className="mt-3 leading-relaxed text-ink">{names.list(covered)}</p>}
        </div>
      )}
      <div className="mt-6 rounded-2xl border border-line bg-white p-5 text-sm">
        <p className="font-semibold text-ink">{t("noInternetTitle")}</p>
        <ol className="mt-2 list-decimal space-y-1.5 ps-5 text-muted">
          <li>{t("noInternet1")}</li>
          <li>{t("noInternet2")}</li>
          <li>{t("noInternet3")}</li>
          <li>{t("noInternet4")}</li>
        </ol>
        <p className="mt-3 font-medium text-ink">{t("keepEsim")}</p>
        <p className="mt-3 text-muted">
          {t("reportIntro")}{" "}
          <Link href="/account#support" className="font-semibold text-orange hover:underline">
            {t("reportLink")} <span aria-hidden className="inline-block rtl:-scale-x-100">→</span>
          </Link>
        </p>
      </div>
      {isTopUpEnabled() && <HowToRecharge locale={locale} />}
      <HelpLine t={t} />
    </>
  );
}

/** "How to recharge": only while the recharge switch (TOPUP_ENABLED) is on. */
async function HowToRecharge({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "recharge.how" });
  return (
    <div className="mt-6 rounded-2xl border border-line bg-white p-5 text-sm">
      <p className="font-semibold text-ink">{t("title")}</p>
      <ol className="mt-2 list-decimal space-y-1.5 ps-5 text-muted">
        <li>{t("step1")}</li>
        <li>{t("step2")}</li>
        <li>{t("step3")}</li>
      </ol>
      <p className="mt-3 text-muted">{t("note")}</p>
      <Link href="/login" className="mt-3 inline-block font-semibold text-orange hover:underline">
        {t("signIn")} <span aria-hidden className="inline-block rtl:-scale-x-100">→</span>
      </Link>
    </div>
  );
}

function NotReadyYet({ order, t }: { order: CheckoutOrder; t: T }) {
  const failed = order.provisioningStatus === "failed";
  return (
    <>
      <h1 className="mt-2 flex items-center gap-2 text-3xl font-light tracking-tight text-ink sm:text-4xl">
        <Clock className="size-7 text-orange" />
        {failed ? t("failedTitle") : t("settingUpTitle")}
      </h1>
      <p className="mt-3 max-w-xl text-muted">
        {failed ? t("failedText", { email: maskEmail(order.customerEmail, t("yourEmail")) }) : t("settingUpText")}{" "}
        {t("qrWillAppear")}
      </p>
      <HelpLine t={t} />
    </>
  );
}

function SimCardOrder({ order, locale, t }: { order: CheckoutOrder; locale: string; t: T }) {
  const status = order.shippingStatus ?? "awaiting";
  const date = (iso: string) => new Date(iso).toLocaleDateString(formatTag(locale), { day: "numeric", month: "long", year: "numeric" });
  return (
    <>
      <h1 className="mt-2 flex items-center gap-2 text-3xl font-light tracking-tight text-ink sm:text-4xl">
        {status === "awaiting" ? <Package className="size-7 text-orange" /> : <Truck className="size-7 text-emerald-600" />}
        {t(status === "delivered" ? "sim.deliveredTitle" : status === "shipped" ? "sim.shippedTitle" : "sim.awaitingTitle")}
      </h1>
      <p className="mt-3 max-w-xl text-muted">
        {t(status === "delivered" ? "sim.deliveredText" : status === "shipped" ? "sim.shippedText" : "sim.awaitingText")}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {order.shippingAddress && (
          <div className="rounded-2xl border border-line bg-white p-5 text-sm">
            <p className="font-semibold text-ink">{t("sim.shippingTo")}</p>
            <p className="mt-2 whitespace-pre-line text-muted">{formatAddress(order.shippingAddress)}</p>
          </div>
        )}
        <div className="rounded-2xl border border-line bg-white p-5 text-sm">
          <p className="font-semibold text-ink">{t("sim.status")}</p>
          <ul className="mt-2 space-y-1 text-muted">
            <li>{t("sim.paid", { date: date(order.createdAt) })}</li>
            {order.shippedAt && <li>{t("sim.posted", { date: date(order.shippedAt) })}</li>}
            {order.trackingNumber && (
              <li>
                {t("sim.tracking")} <span className="font-mono text-ink">{order.trackingNumber}</span>
              </li>
            )}
            {order.deliveredAt && <li>{t("sim.delivered", { date: date(order.deliveredAt) })}</li>}
            {order.iccid && (
              <li>
                {t("sim.iccid")} <span className="font-mono text-ink">{order.iccid}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-line bg-white p-5 text-sm">
        <p className="font-semibold text-ink">{t("sim.whenArrives")}</p>
        <ol className="mt-2 list-decimal space-y-1.5 ps-5 text-muted">
          <li>{t("sim.step1")}</li>
          <li>{t("sim.step2")}</li>
          <li>{t("sim.step3")}</li>
        </ol>
        <p className="mt-3 text-muted">{t("sim.keep", { period: pendingAnswer("inactivityPeriod", locale) })}</p>
      </div>

      <p className="mt-6 text-sm text-muted">{pendingAnswer("returns", locale)}</p>
      <HelpLine t={t} />
    </>
  );
}

function TopUpOrder({ order, locale, t }: { order: CheckoutOrder; locale: string; t: T }) {
  const ending = order.iccid?.slice(-4) ?? "????";
  if (order.provisioningStatus === "provisioned") {
    return (
      <>
        <h1 className="mt-2 flex items-center gap-2 text-3xl font-light tracking-tight text-ink sm:text-4xl">
          <CheckCircle2 className="size-7 text-emerald-600" />
          {t("topup.readyTitle")}
        </h1>
        <p className="mt-3 max-w-xl text-muted">
          {t("topup.readyText", { plan: order.planName, ending, window: pendingAnswer("startWindow", locale) })}
        </p>
        <HelpLine t={t} />
      </>
    );
  }
  const failed = order.provisioningStatus === "failed";
  return (
    <>
      <h1 className="mt-2 flex items-center gap-2 text-3xl font-light tracking-tight text-ink sm:text-4xl">
        <Clock className="size-7 text-orange" />
        {failed ? t("topup.failedTitle") : t("topup.addingTitle", { ending })}
      </h1>
      <p className="mt-3 max-w-xl text-muted">
        {failed ? t("topup.failedText", { email: maskEmail(order.customerEmail, t("yourEmail")) }) : t("topup.addingText")}
      </p>
      <HelpLine t={t} />
    </>
  );
}

async function LeaveReview({ order, locale }: { order: CheckoutOrder; locale: string }) {
  const delivered = order.productType === "physical_sim" ? Boolean(order.shippedAt) : order.provisioningStatus === "provisioned";
  const token = delivered && canReview(order) ? reviewToken(order.id) : null;
  if (!token) return null;
  // The order page must open even if the reviews table can't be read.
  const existing = await getReviewForOrder(order.id).catch(() => ({ status: "pending" as const }));
  if (existing) return null;
  const t = await getTranslations({ locale, namespace: "reviews.orderCard" });
  return (
    <div className="mt-8 rounded-2xl border border-line bg-white p-5 text-sm">
      <p className="font-semibold text-ink">{t("title")}</p>
      <p className="mt-1 text-muted">{t("text")}</p>
      <Link href={`/review/${token}`} className="mt-3 inline-block font-semibold text-orange hover:underline">
        {t("button")} <span aria-hidden className="inline-block rtl:-scale-x-100">→</span>
      </Link>
    </div>
  );
}

function formatAddress(a: ShippingAddress): string {
  return [a.name, a.line1, a.line2, [a.postalCode, a.city].filter(Boolean).join(" "), a.state, a.country].filter(Boolean).join("\n");
}

function HelpLine({ t }: { t: T }) {
  return (
    <p className="mt-8 text-sm text-muted">
      {t("questions")}{" "}
      <Link href="/help" className="font-semibold text-orange hover:underline">
        {t("getHelp")}
      </Link>
    </p>
  );
}
