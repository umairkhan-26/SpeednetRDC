"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/staff/auth";
import { createPromoCodes, setPromoActive } from "./repository";
import { MAX_BATCH, MAX_NOTE, MAX_PERCENT, MIN_PERCENT, normalizeCode } from "./rules";

const PAGE = "/admin/promo-codes";

/** A whole number from a form field; null when left empty, NaN when invalid. */
function wholeNumber(value: FormDataEntryValue | null, min: number, max: number): number | null {
  const text = String(value ?? "").trim();
  if (!text) return null;
  const number = Number(text);
  return Number.isInteger(number) && number >= min && number <= max ? number : NaN;
}

export async function createPromoCodesAction(formData: FormData): Promise<void> {
  const session = await requireAdminSession();
  const typed = String(formData.get("code") ?? "").trim();
  const code = typed ? normalizeCode(typed) : null;
  const percent = wholeNumber(formData.get("percent"), MIN_PERCENT, MAX_PERCENT);
  const quantity = wholeNumber(formData.get("quantity"), 1, MAX_BATCH) ?? 1;
  const maxUses = wholeNumber(formData.get("maxUses"), 1, 1_000_000);
  const expiresOn = String(formData.get("expiresOn") ?? "").trim() || null;
  const note = String(formData.get("note") ?? "").trim().slice(0, MAX_NOTE) || null;

  if (typed && !code) redirect(`${PAGE}?error=code`);
  if (percent === null || Number.isNaN(percent) || Number.isNaN(quantity) || Number.isNaN(maxUses)) redirect(`${PAGE}?error=numbers`);
  if (expiresOn && (!/^\d{4}-\d{2}-\d{2}$/.test(expiresOn) || expiresOn < new Date().toISOString().slice(0, 10))) redirect(`${PAGE}?error=date`);

  const created = await createPromoCodes({ code, quantity, percent, maxUses, expiresOn, note, createdBy: session.staffId });
  if (created.length === 0) redirect(`${PAGE}?error=exists`);
  redirect(`${PAGE}?created=${created.join(",")}`);
}

export async function togglePromoCodeAction(formData: FormData): Promise<void> {
  await requireAdminSession();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;
  await setPromoActive(id, formData.get("active") === "yes");
  revalidatePath(PAGE);
}
