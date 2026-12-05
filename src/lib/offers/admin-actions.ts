"use server";

import { redirect } from "next/navigation";
import { sendEmail } from "@/lib/email/send";
import { getStaffAccountById } from "@/lib/staff/accounts";
import { requireAdminSession } from "@/lib/staff/auth";
import { offerEmail } from "./email";
import { claimForOffer, dueForOffer, listSubscribers, OFFER_BATCH, releaseOffer } from "./repository";

const PAGE = "/admin/offers";

/** "test" goes to the admin's own address; "send" needs the box ticked. */
export async function sendOfferAction(formData: FormData): Promise<void> {
  const session = await requireAdminSession();
  const subject = String(formData.get("subject") ?? "").trim().slice(0, 120);
  const message = String(formData.get("message") ?? "").trim().slice(0, 2000);
  const code = String(formData.get("code") ?? "").trim().toUpperCase().slice(0, 32) || null;
  const locale = String(formData.get("locale") ?? "en");
  if (!subject || !message) redirect(`${PAGE}?error=empty`);
  const offer = { subject, message, code };

  if (formData.get("intent") === "test") {
    const account = await getStaffAccountById(session.staffId);
    const content = await offerEmail(0, locale === "all" ? "en" : locale, offer);
    const result = account && content ? await sendEmail({ to: account.email, subject: content.subject, html: content.html, text: content.text }) : null;
    redirect(`${PAGE}?test=${result?.ok ? "ok" : "failed"}`);
  }

  if (formData.get("confirm") !== "yes") redirect(`${PAGE}?error=confirm`);
  let sent = 0;
  let failed = 0;
  for (const person of dueForOffer(await listSubscribers(), locale).slice(0, OFFER_BATCH)) {
    const content = await offerEmail(person.id, person.locale, offer);
    if (!content || !(await claimForOffer(person.id))) continue;
    const result = await sendEmail({
      to: person.email,
      subject: content.subject,
      html: content.html,
      text: content.text,
      headers: { "List-Unsubscribe": `<${content.stopUrl}>` },
    });
    if (result.ok) sent++;
    else {
      failed++;
      await releaseOffer(person.id);
    }
  }
  redirect(`${PAGE}?sent=${sent}&failed=${failed}`);
}
