"use server";

import { revalidatePath } from "next/cache";
import { deleteOrderRow, setOrderArchived } from "@/lib/checkout/orders-repository";
import { getAdminT } from "@/i18n/admin";
import { logAudit } from "./accounts";
import { requireAdminSession } from "./auth";

export interface OrderAdminResult {
  ok: boolean;
  message: string;
}

async function msg(key: string, values?: Record<string, string | number>): Promise<string> {
  const t = await getAdminT();
  return t(`orderActions.${key}`, values);
}

function refresh() {
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
}

/** Hides an order (or, for an unpaid checkout, its whole payment) from the admin lists. Nothing is deleted. */
export async function archiveOrderAction(orderId: number, wholePayment = false): Promise<OrderAdminResult> {
  const session = await requireAdminSession();
  if (!(await setOrderArchived(orderId, true, wholePayment))) return { ok: false, message: await msg("missing") };
  await logAudit(session.staffId, "order_archived", null, `ORD-${orderId}`);
  refresh();
  return { ok: true, message: await msg("archived", { id: orderId }) };
}

export async function unarchiveOrderAction(orderId: number): Promise<OrderAdminResult> {
  const session = await requireAdminSession();
  if (!(await setOrderArchived(orderId, false))) return { ok: false, message: await msg("missing") };
  await logAudit(session.staffId, "order_unarchived", null, `ORD-${orderId}`);
  refresh();
  return { ok: true, message: await msg("unarchived", { id: orderId }) };
}

/** Permanently deletes an unpaid, failed, test or demo order. Paid real orders are refused: archive them instead. */
export async function deleteOrderAction(orderId: number): Promise<OrderAdminResult> {
  const session = await requireAdminSession();
  const outcome = await deleteOrderRow(orderId);
  if (outcome !== "deleted") return { ok: false, message: await msg(outcome) };
  await logAudit(session.staffId, "order_deleted", null, `ORD-${orderId}`);
  refresh();
  return { ok: true, message: await msg("deleted", { id: orderId }) };
}
