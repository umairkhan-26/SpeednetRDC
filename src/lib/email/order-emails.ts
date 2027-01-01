import { hasLocale } from "next-intl";
import { getNames } from "@/i18n/get-names";
import { languageTag, routing } from "@/i18n/routing";
import { getOrderById, markConfirmationEmailSent, type CheckoutOrder } from "@/lib/checkout/orders-repository";
import { getAppUrl } from "@/lib/checkout/stripe";
import { pendingAnswer } from "@/lib/physical-sim";
import { getPlanForOrder } from "@/data/plans";
import { coveredPlaces } from "@/lib/plan-coverage";
import { sendEmail } from "./send";
import { coinsEarnedByOrders, getReferralCode, isRewardsEnabled } from "@/lib/rewards/repository";
import { orderReadyEmail, simOnItsWayEmail, simShippedEmail, topUpReadyEmail } from "./templates";

type EmailResult = { ok: boolean; message: string };

const orderLocale = (order: Pick<CheckoutOrder, "locale">) => (hasLocale(routing.locales, order.locale) ? order.locale : routing.defaultLocale);

/** The customer's private order page, in the language they checked out in. */
export function orderPageUrl(order: Pick<CheckoutOrder, "accessToken" | "locale">): string | null {
  if (!order.accessToken) return null;
  return `${getAppUrl()}/${orderLocale(order)}/order/${order.accessToken}`;
}

/** The account's "Report a problem" section (the customer signs in with their order email). */
function reportProblemUrl(order: Pick<CheckoutOrder, "locale">): string {
  return `${getAppUrl()}/${orderLocale(order)}/account#support`;
}

/** The order's plan and every place it works in, named in the customer's language. Only the saved name when the plan is no longer in the catalogue. */
async function planInTheirLanguage(order: CheckoutOrder): Promise<{ planName: string; covered?: { count: number; names: string } }> {
  const plan = order.planId ? getPlanForOrder(order.planId) : undefined;
  if (!plan) return { planName: order.planName };
  const locale = orderLocale(order);
  const names = await getNames(locale);
  const places = coveredPlaces(plan)
    .map((p) => names.country({ name: p.name, iso: p.iso ?? "" }))
    .sort((a, b) => a.localeCompare(b, languageTag(locale)));
  return { planName: names.planName(plan), covered: places.length ? { count: places.length, names: names.list(places) } : undefined };
}

export interface OrderEmailResult {
  ok: boolean;
  /** For the admin panel's translated message: a key under admin.msg.orderEmail. */
  code: "notFound" | "notProvisioned" | "alreadySent" | "noLink" | "notSent" | "sent" | "unexpected" | "simCardOrder" | "topupNotReady";
  /** English, for logs. */
  message: string;
  email?: string;
  error?: string;
}

/** What an order email says about coins; nothing when rewards are off or the lookup fails. */
async function emailRewards(order: CheckoutOrder) {
  if (!isRewardsEnabled()) return undefined;
  try {
    const code = await getReferralCode(order.customerEmail);
    return { coins: await coinsEarnedByOrders([order.id]), inviteUrl: `${getAppUrl()}/${orderLocale(order)}/?ref=${code}` };
  } catch (error) {
    console.error(`[rewards] Order ${order.id}: left coins out of the email:`, error);
    return undefined;
  }
}

/**
 * Emails the customer the link to their private order page once their
 * eSIM is provisioned — never the activation code itself. Sent once per
 * order unless `resend` is set (admin "Resend email"). A top-up gets its
 * own "data added" email instead. Never throws.
 */
export async function sendOrderReadyEmail(orderId: number, opts: { resend?: boolean } = {}): Promise<OrderEmailResult> {
  try {
    const order = await getOrderById(orderId);
    if (!order) return { ok: false, code: "notFound", message: "Order not found." };
    if (order.productType === "topup") return sendTopUpReadyEmail(orderId, opts);
    if (order.productType === "physical_sim") return { ok: false, code: "simCardOrder", message: "SIM card orders get shipping emails instead." };
    if (order.provisioningStatus !== "provisioned") return { ok: false, code: "notProvisioned", message: "The eSIM isn't provisioned yet." };
    if (order.confirmationEmailSentAt && !opts.resend) return { ok: true, code: "alreadySent", message: "Already sent." };
    const url = orderPageUrl(order);
    if (!url) return { ok: false, code: "noLink", message: "Order has no private link." };

    const email = orderReadyEmail({
      locale: orderLocale(order),
      rewards: await emailRewards(order),
      customerName: order.customerName,
      ...(await planInTheirLanguage(order)),
      orderNumber: order.id,
      orderUrl: url,
      reportProblemUrl: reportProblemUrl(order),
      withdrawalConsentAt: order.withdrawalConsentAt,
    });
    const result = await sendEmail({
      to: order.customerEmail,
      ...email,
      idempotencyKey: opts.resend ? `order-ready-${order.id}-${Date.now()}` : `order-ready-${order.id}`,
    });
    if (!result.ok) return { ok: false, code: "notSent", error: result.error, message: `Email not sent: ${result.error}` };
    await markConfirmationEmailSent(order.id);
    return { ok: true, code: "sent", email: order.customerEmail, message: `Email sent to ${order.customerEmail}.` };
  } catch (error) {
    console.error(`[email] Order ${orderId} ready email failed:`, error);
    return { ok: false, code: "unexpected", message: "Email not sent (unexpected error — see server logs)." };
  }
}

/** "We're preparing your SIM card" — sent once, when a SIM card order is paid. Never throws. */
export async function sendSimOnItsWayEmail(orderId: number): Promise<EmailResult> {
  try {
    const order = await getOrderById(orderId);
    if (!order || order.productType !== "physical_sim" || order.status !== "completed") return { ok: false, message: "Not a paid SIM card order." };
    if (order.confirmationEmailSentAt) return { ok: true, message: "Already sent." };
    const url = orderPageUrl(order);
    if (!url) return { ok: false, message: "Order has no private link." };
    const email = simOnItsWayEmail({
      locale: orderLocale(order),
      rewards: await emailRewards(order),
      customerName: order.customerName,
      orderNumber: order.id,
      orderUrl: url,
      returnsText: pendingAnswer("returns", orderLocale(order)),
    });
    const result = await sendEmail({ to: order.customerEmail, ...email, idempotencyKey: `sim-on-its-way-${order.id}` });
    if (!result.ok) return { ok: false, message: `Email not sent: ${result.error}` };
    await markConfirmationEmailSent(order.id);
    return { ok: true, message: `Email sent to ${order.customerEmail}.` };
  } catch (error) {
    console.error(`[email] Order ${orderId} "on its way" email failed:`, error);
    return { ok: false, message: "Email not sent (unexpected error — see server logs)." };
  }
}

/** "Your SIM has shipped" — after staff record the card and tracking number. Never throws. */
export async function sendSimShippedEmail(orderId: number): Promise<EmailResult> {
  try {
    const order = await getOrderById(orderId);
    if (!order || order.productType !== "physical_sim" || order.shippingStatus !== "shipped") return { ok: false, message: "Order isn't shipped." };
    const url = orderPageUrl(order);
    if (!url) return { ok: false, message: "Order has no private link." };
    const email = simShippedEmail({
      locale: orderLocale(order),
      customerName: order.customerName,
      orderNumber: order.id,
      orderUrl: url,
      trackingNumber: order.trackingNumber,
    });
    const result = await sendEmail({ to: order.customerEmail, ...email, idempotencyKey: `sim-shipped-${order.id}` });
    return result.ok ? { ok: true, message: `Shipping email sent to ${order.customerEmail}.` } : { ok: false, message: `Shipping email not sent: ${result.error}` };
  } catch (error) {
    console.error(`[email] Order ${orderId} "shipped" email failed:`, error);
    return { ok: false, message: "Shipping email not sent (unexpected error — see server logs)." };
  }
}

/** "Data added to your SIM" — sent once, when a top-up's plan is on the SIM. Never throws. */
export async function sendTopUpReadyEmail(orderId: number, opts: { resend?: boolean } = {}): Promise<OrderEmailResult> {
  try {
    const order = await getOrderById(orderId);
    if (!order || order.productType !== "topup") return { ok: false, code: "notFound", message: "Not a top-up order." };
    if (order.provisioningStatus !== "provisioned") return { ok: false, code: "topupNotReady", message: "The plan isn't on the SIM yet." };
    if (order.confirmationEmailSentAt && !opts.resend) return { ok: true, code: "alreadySent", message: "Already sent." };
    const url = orderPageUrl(order);
    if (!url || !order.iccid) return { ok: false, code: "noLink", message: "Order has no private link." };
    const email = topUpReadyEmail({
      locale: orderLocale(order),
      rewards: await emailRewards(order),
      customerName: order.customerName,
      planName: (await planInTheirLanguage(order)).planName,
      orderNumber: order.id,
      simEnding: order.iccid.slice(-4),
      orderUrl: url,
      startWindowText: pendingAnswer("startWindow", orderLocale(order)),
      withdrawalConsentAt: order.withdrawalConsentAt,
    });
    const result = await sendEmail({
      to: order.customerEmail,
      ...email,
      idempotencyKey: opts.resend ? `topup-ready-${order.id}-${Date.now()}` : `topup-ready-${order.id}`,
    });
    if (!result.ok) return { ok: false, code: "notSent", error: result.error, message: `Email not sent: ${result.error}` };
    await markConfirmationEmailSent(order.id);
    return { ok: true, code: "sent", email: order.customerEmail, message: `Email sent to ${order.customerEmail}.` };
  } catch (error) {
    console.error(`[email] Order ${orderId} top-up email failed:`, error);
    return { ok: false, code: "unexpected", message: "Email not sent (unexpected error — see server logs)." };
  }
}
