"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/staff/auth";
import { createPromoCodes, deletePromo, getPromoById, setPromoActive, setPromoArchived, updatePromo } from "./repository";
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

const idFrom = (formData: FormData): number | null => {
  const id = Number(formData.get("id"));
  return Number.isInteger(id) && id > 0 ? id : null;
};

export async function updatePromoCodeAction(formData: FormData): Promise<void> {
  await requireAdminSession();
  const id = idFrom(formData);
  const promo = id && (await getPromoById(id));
  if (!promo) redirect(`${PAGE}?error=missing`);

  const back = `${PAGE}?edit=${promo.id}`;
  // The code field is locked, and so not sent, once the code has been used.
  const typed = formData.get("code");
  const code = typed === null ? promo.code : normalizeCode(typed);
  const percent = wholeNumber(formData.get("percent"), MIN_PERCENT, MAX_PERCENT);
  const maxUses = wholeNumber(formData.get("maxUses"), 1, 1_000_000);
  const expiresOn = String(formData.get("expiresOn") ?? "").trim() || null;
  const note = String(formData.get("note") ?? "").trim().slice(0, MAX_NOTE) || null;

  if (!code) redirect(`${back}&error=code`);
  if (percent === null || Number.isNaN(percent) || Number.isNaN(maxUses)) redirect(`${back}&error=numbers`);
  // An expired code can keep its old date while something else is changed.
  if (expiresOn && expiresOn !== promo.expiresOn && (!/^\d{4}-\d{2}-\d{2}$/.test(expiresOn) || expiresOn < new Date().toISOString().slice(0, 10))) redirect(`${back}&error=date`);

  const outcome = await updatePromo(promo.id, { code, percent, maxUses, expiresOn, note });
  if (outcome === "missing") redirect(`${PAGE}?error=missing`);
  if (outcome !== "saved") redirect(`${back}&error=${outcome}`);
  redirect(`${PAGE}?${promo.status === "archived" ? "shown=archived&" : ""}done=saved`);
}

export async function archivePromoCodeAction(formData: FormData): Promise<void> {
  await requireAdminSession();
  const id = idFrom(formData);
  if (!id) return;
  const archive = formData.get("archive") === "yes";
  await setPromoArchived(id, archive);
  redirect(`${PAGE}?${archive ? "done=archived" : "shown=archived&done=restored"}`);
}

export async function deletePromoCodeAction(formData: FormData): Promise<void> {
  await requireAdminSession();
  const id = idFrom(formData);
  if (!id) return;
  await deletePromo(id);
  redirect(`${PAGE}?${formData.get("shown") === "archived" ? "shown=archived&" : ""}done=deleted`);
}
