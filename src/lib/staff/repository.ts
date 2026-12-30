import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { orderPlanName } from "@/data/plans";
import { fromMySQLDateTime, getPool, toMySQLDateTime } from "./db";
import { LIVE_ORDER_SQL, orderKind } from "@/lib/checkout/order-kind";
import { adminOrderConditions, ensurePlanCostsBackfilled, type AdminOrderFilters } from "@/lib/checkout/orders-repository";
import { getSimCardCostEur } from "@/lib/physical-sim";
import { addDays, brusselsDayStart, brusselsToday, salesSeries, type SalesPoint } from "./date-range";

/** A paid order whose plan was delivered: the only kind that has a cost. */
const DELIVERED_SQL = "status = 'completed' AND provisioning_status = 'provisioned'";
// A paid SIM card that has left the building: its blank card and postage are real costs from now on.
const CARD_SHIPPED_SQL = "product_type = 'physical_sim' AND status = 'completed' AND shipping_status IN ('shipped', 'delivered')";
/** Data plans (new eSIMs and top-ups) — SIM card sales are left out of cost and profit for now. */
const DATA_PLAN_SQL = "product_type <> 'physical_sim'";
import type {
  Complaint,
  ComplaintStatus,
  DeliveryStatus,
  Message,
  OrderStatus,
  Shift,
  StaffMember,
  StaffRole,
  StoreOrder,
  Task,
  TaskStatus,
} from "./types";

export interface StaffRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  password_hash: string | null;
  role: StaffRole;
  profile_photo: string | null;
  last_login_at: string | null;
  deactivated_at: string | null;
  session_version: number;
  invited_by: number | null;
  created_at: string | null;
}

export function toStaffMember(row: StaffRow): StaffMember {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    profilePhoto: row.profile_photo,
    status: row.deactivated_at ? "deactivated" : row.password_hash ? "active" : "invited",
    lastLoginAt: fromMySQLDateTime(row.last_login_at),
  };
}

export async function getStaffById(id: number): Promise<StaffMember | null> {
  const pool = await getPool();
  const [rows] = await pool.query<StaffRow[]>("SELECT * FROM staff_members WHERE id = ?", [id]);
  const row = rows[0];
  return row ? toStaffMember(row) : null;
}

export async function listStaff(): Promise<StaffMember[]> {
  const pool = await getPool();
  const [rows] = await pool.query<StaffRow[]>("SELECT * FROM staff_members WHERE removed_at IS NULL ORDER BY name");
  return rows.map(toStaffMember);
}

interface ShiftRow extends RowDataPacket {
  id: number;
  staff_id: number;
  login_time: string;
  logout_time: string | null;
  is_currently_active: number;
}

function toShift(row: ShiftRow): Shift {
  return {
    id: row.id,
    staffId: row.staff_id,
    loginTime: fromMySQLDateTime(row.login_time),
    logoutTime: fromMySQLDateTime(row.logout_time),
    isCurrentlyActive: Boolean(row.is_currently_active),
  };
}

export async function getOpenShift(staffId: number): Promise<Shift | null> {
  const pool = await getPool();
  const [rows] = await pool.query<ShiftRow[]>(
    "SELECT * FROM shifts WHERE staff_id = ? AND is_currently_active = 1 ORDER BY id DESC LIMIT 1",
    [staffId]
  );
  const row = rows[0];
  return row ? toShift(row) : null;
}

export async function getTodaysShifts(staffId: number): Promise<Shift[]> {
  const pool = await getPool();
  const [rows] = await pool.query<ShiftRow[]>(
    "SELECT * FROM shifts WHERE staff_id = ? AND DATE(login_time) = CURDATE() ORDER BY id DESC",
    [staffId]
  );
  return rows.map(toShift);
}

export async function getShiftHistory(staffId: number, limit = 30): Promise<Shift[]> {
  const pool = await getPool();
  const [rows] = await pool.query<ShiftRow[]>(
    "SELECT * FROM shifts WHERE staff_id = ? ORDER BY id DESC LIMIT ?",
    [staffId, limit]
  );
  return rows.map(toShift);
}

export async function clockIn(staffId: number): Promise<Shift> {
  const pool = await getPool();
  const nowDate = new Date();
  const [result] = await pool.query<ResultSetHeader>(
    "INSERT INTO shifts (staff_id, login_time, is_currently_active) VALUES (?, ?, 1)",
    [staffId, toMySQLDateTime(nowDate)]
  );
  return {
    id: result.insertId,
    staffId,
    loginTime: nowDate.toISOString(),
    logoutTime: null,
    isCurrentlyActive: true,
  };
}

export async function clockOut(shiftId: number): Promise<void> {
  const pool = await getPool();
  await pool.query("UPDATE shifts SET logout_time = ?, is_currently_active = 0 WHERE id = ?", [
    toMySQLDateTime(new Date()),
    shiftId,
  ]);
}

export async function countActiveStaffNow(): Promise<number> {
  const pool = await getPool();
  const [rows] = await pool.query<(RowDataPacket & { count: number })[]>(
    "SELECT COUNT(*) AS count FROM shifts WHERE is_currently_active = 1"
  );
  return rows[0].count;
}

export async function getActiveStaffIds(): Promise<Set<number>> {
  const pool = await getPool();
  const [rows] = await pool.query<(RowDataPacket & { staff_id: number })[]>(
    "SELECT DISTINCT staff_id FROM shifts WHERE is_currently_active = 1"
  );
  return new Set(rows.map((r) => r.staff_id));
}

interface TaskRow extends RowDataPacket {
  id: number;
  title: string;
  description: string | null;
  assigned_to: number | null;
  status: TaskStatus;
  due_date: string | null;
  created_by: number | null;
  assigned_to_name?: string | null;
}

function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    assignedTo: row.assigned_to,
    assignedToName: row.assigned_to_name ?? undefined,
    status: row.status,
    dueDate: row.due_date,
    createdBy: row.created_by,
  };
}

export async function getTasksForStaff(staffId: number): Promise<Task[]> {
  const pool = await getPool();
  const [rows] = await pool.query<TaskRow[]>(
    "SELECT * FROM tasks WHERE assigned_to = ? ORDER BY due_date IS NULL, due_date, id",
    [staffId]
  );
  return rows.map(toTask);
}

export async function listAllTasks(): Promise<Task[]> {
  const pool = await getPool();
  const [rows] = await pool.query<TaskRow[]>(
    `SELECT tasks.*, staff_members.name AS assigned_to_name
     FROM tasks
     LEFT JOIN staff_members ON staff_members.id = tasks.assigned_to
     ORDER BY tasks.due_date IS NULL, tasks.due_date, tasks.id`
  );
  return rows.map(toTask);
}

export async function getTaskById(taskId: number): Promise<Task | null> {
  const pool = await getPool();
  const [rows] = await pool.query<TaskRow[]>("SELECT * FROM tasks WHERE id = ?", [taskId]);
  const row = rows[0];
  return row ? toTask(row) : null;
}

export async function updateTaskStatus(taskId: number, status: TaskStatus): Promise<void> {
  const pool = await getPool();
  await pool.query("UPDATE tasks SET status = ? WHERE id = ?", [status, taskId]);
}

export async function createTask(input: {
  title: string;
  description: string | null;
  assignedTo: number;
  dueDate: string | null;
  createdBy: number;
}): Promise<Task> {
  const pool = await getPool();
  const [result] = await pool.query<ResultSetHeader>(
    "INSERT INTO tasks (title, description, assigned_to, status, due_date, created_by) VALUES (?, ?, ?, 'pending', ?, ?)",
    [input.title, input.description, input.assignedTo, input.dueDate, input.createdBy]
  );
  return {
    id: result.insertId,
    title: input.title,
    description: input.description,
    assignedTo: input.assignedTo,
    status: "pending",
    dueDate: input.dueDate,
    createdBy: input.createdBy,
  };
}

interface ComplaintRow extends RowDataPacket {
  id: number;
  customer_name: string;
  subject: string;
  status: ComplaintStatus;
  created_at: string;
}

function toComplaint(row: ComplaintRow): Complaint {
  return {
    id: row.id,
    customerName: row.customer_name,
    subject: row.subject,
    status: row.status,
    createdAt: fromMySQLDateTime(row.created_at),
  };
}

export async function listRecentComplaints(limit = 5): Promise<Complaint[]> {
  const pool = await getPool();
  const [rows] = await pool.query<ComplaintRow[]>(
    "SELECT * FROM complaints ORDER BY created_at DESC LIMIT ?",
    [limit]
  );
  return rows.map(toComplaint);
}

export async function countOpenComplaints(): Promise<number> {
  const pool = await getPool();
  const [rows] = await pool.query<(RowDataPacket & { count: number })[]>(
    "SELECT COUNT(*) AS count FROM complaints WHERE status = 'open'"
  );
  return rows[0].count;
}

interface OrderRow extends RowDataPacket {
  plan_id: string | null;
  id: number;
  plan_name: string;
  country_name: string;
  country_code: string;
  customer_name: string;
  customer_email: string;
  amount_eur: string;
  status: OrderStatus;
  provisioning_status: DeliveryStatus;
  stripe_checkout_session_id: string | null;
  product_type?: StoreOrder["productType"];
  shipping_status?: StoreOrder["shippingStatus"];
  created_at: string;
}

function toOrder(row: OrderRow): StoreOrder {
  return {
    id: row.id,
    planName: orderPlanName(row.plan_id, row.plan_name),
    countryName: row.country_name,
    countryCode: row.country_code,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    amountEur: Number(row.amount_eur),
    status: row.status,
    deliveryStatus: row.provisioning_status,
    kind: orderKind(row.stripe_checkout_session_id),
    productType: row.product_type ?? "esim",
    shippingStatus: row.shipping_status ?? null,
    createdAt: fromMySQLDateTime(row.created_at),
  };
}

/** Newest orders of every kind (live, test, demo) — each is labelled in the UI. */
export async function listRecentOrders(limit = 8, range: DateRange = {}): Promise<StoreOrder[]> {
  const pool = await getPool();
  const { conditions, params } = adminOrderConditions("", "all", { ...range, archived: "hide" });
  const [rows] = await pool.query<OrderRow[]>(`SELECT * FROM orders WHERE ${conditions.join(" AND ")} ORDER BY created_at DESC LIMIT ?`, [...params, limit]);
  return rows.map(toOrder);
}

/** Orders placed from (inclusive) to (exclusive); empty = all time. */
export type DateRange = Pick<AdminOrderFilters, "from" | "to">;

/** Live orders matching the filters. Archived ones count too, unless the filters say otherwise. */
function liveOrdersWhere(filters: AdminOrderFilters & { query?: string }): { where: string; params: (string | number)[] } {
  const { conditions, params } = adminOrderConditions(filters.query ?? "", "all", { ...filters, archived: filters.archived ?? "all" });
  return { where: [LIVE_ORDER_SQL, ...conditions].join(" AND "), params };
}

// Every business figure below counts live (real-money) orders only — never
// Stripe test-mode orders or seeded demo rows. See src/lib/checkout/order-kind.ts.

/**
 * Headline figures, live orders only. Revenue is what customers paid
 * (amount_eur: plan price plus the 5% "taxes & fees" line) for paid,
 * non-refunded orders. Cost is the Transatel wholesale cost saved on each
 * order, counted only once its eSIM was delivered; a paid order whose
 * delivery failed has revenue but no cost yet, and a refunded one has
 * neither. A SIM card counts the same way: revenue is what was paid (card +
 * shipping), costs are the included plan, plus the blank card
 * (SIM_CARD_COST_EUR) and the real postage once it is shipped. Profit =
 * revenue - cost, before Stripe fees and VAT. Costs that are not known are
 * not invented: those orders go into ordersWithoutCost.
 */
export async function getOrderStats(filters: AdminOrderFilters & { query?: string } = {}): Promise<{
  totalRevenue: number;
  totalOrders: number;
  /** Orders paid and not refunded: the ones in totalRevenue. */
  paidOrders: number;
  refundedOrders: number;
  refundedAmount: number;
  conversionRate: number;
  totalCost: number;
  totalProfit: number;
  /** Profit as a % of revenue, or null with no revenue. */
  profitMargin: number | null;
  /** Delivered orders with no recorded cost (plan missing from the grid). */
  ordersWithoutCost: number;
  stripeFees: number;
  /** Paid orders whose Stripe fee hasn't been fetched yet. */
  ordersWithoutStripeFee: number;
  /** Revenue from data plans only. */
  dataPlanRevenue: number;
  /** Revenue from SIM card sales (card + shipping); part of totalRevenue. */
  simCardRevenue: number;
  /** Known costs of SIM card sales (included plan, blank cards, postage). */
  simCardCost: number;
  simCardProfit: number;
}> {
  await ensurePlanCostsBackfilled();
  const cardCost = getSimCardCostEur();
  const { where, params } = liveOrdersWhere(filters);
  const cardCostLiteral = cardCost === null ? 0 : cardCost; // our own number, never user input
  const pool = await getPool();
  const [rows] = await pool.query<
    (RowDataPacket & {
      total: number;
      completed: string | number | null;
      refunded: string | number | null;
      refunded_amount: string | null;
      revenue: string | null;
      cost: string | null;
      cost_unknown: string | number | null;
      fees: string | null;
      fees_missing: string | number | null;
      plan_revenue: string | null;
      sim_plan_cost: string | null;
      postage: string | null;
      cards_shipped: string | number | null;
    })[]
  >(
    `SELECT COUNT(*) AS total,
            SUM(status = 'completed') AS completed,
            SUM(status = 'refunded') AS refunded,
            SUM(CASE WHEN status = 'refunded' THEN amount_eur ELSE 0 END) AS refunded_amount,
            SUM(CASE WHEN status = 'completed' THEN amount_eur ELSE 0 END) AS revenue,
            SUM(CASE WHEN status = 'completed' AND ${DATA_PLAN_SQL} THEN amount_eur ELSE 0 END) AS plan_revenue,
            SUM(CASE WHEN ${DELIVERED_SQL} THEN COALESCE(plan_cost_eur, 0) ELSE 0 END) AS cost,
            SUM(CASE WHEN (${DELIVERED_SQL} AND plan_cost_eur IS NULL)
                       OR (${CARD_SHIPPED_SQL} AND (shipping_cost_eur IS NULL OR ${cardCost === null ? 1 : 0} = 1)) THEN 1 ELSE 0 END) AS cost_unknown,
            SUM(CASE WHEN ${DELIVERED_SQL} AND NOT (${DATA_PLAN_SQL}) THEN COALESCE(plan_cost_eur, 0) ELSE 0 END) AS sim_plan_cost,
            SUM(CASE WHEN ${CARD_SHIPPED_SQL} THEN COALESCE(shipping_cost_eur, 0) ELSE 0 END) AS postage,
            SUM(CASE WHEN ${CARD_SHIPPED_SQL} THEN 1 ELSE 0 END) AS cards_shipped,
            SUM(CASE WHEN status = 'completed' THEN COALESCE(stripe_fee_eur, 0) ELSE 0 END) AS fees,
            SUM(CASE WHEN status = 'completed' AND stripe_fee_eur IS NULL THEN 1 ELSE 0 END) AS fees_missing
     FROM orders WHERE ${where}`,
    params
  );
  const r = rows[0];
  const revenue = Number(r.revenue ?? 0);
  const planRevenue = Number(r.plan_revenue ?? 0);
  const simCardsCost = Math.round((Number(r.sim_plan_cost ?? 0) + Number(r.postage ?? 0) + Number(r.cards_shipped ?? 0) * cardCostLiteral) * 100) / 100;
  const cost = Math.round((Number(r.cost ?? 0) + Number(r.postage ?? 0) + Number(r.cards_shipped ?? 0) * cardCostLiteral) * 100) / 100;
  const profit = Math.round((revenue - cost) * 100) / 100;
  const completed = Number(r.completed ?? 0);
  return {
    totalRevenue: revenue,
    totalOrders: r.total,
    paidOrders: completed,
    refundedOrders: Number(r.refunded ?? 0),
    refundedAmount: Number(r.refunded_amount ?? 0),
    conversionRate: r.total > 0 ? (completed / r.total) * 100 : 0,
    totalCost: cost,
    totalProfit: profit,
    profitMargin: revenue > 0 ? (profit / revenue) * 100 : null,
    ordersWithoutCost: Number(r.cost_unknown ?? 0),
    stripeFees: Number(r.fees ?? 0),
    ordersWithoutStripeFee: Number(r.fees_missing ?? 0),
    dataPlanRevenue: planRevenue,
    simCardRevenue: Math.round((revenue - planRevenue) * 100) / 100,
    simCardCost: simCardsCost,
    simCardProfit: Math.round((revenue - planRevenue - simCardsCost) * 100) / 100,
  };
}

const DEFAULT_CHART_DAYS = 14;

/**
 * Revenue, profit and orders over the period (live orders), on the same basis
 * as getOrderStats: per Belgian day, or per hour within a single day. Without
 * dates: the last 14 days.
 */
export async function getSalesOverTime(range: DateRange = {}): Promise<{ byHour: boolean; points: SalesPoint[] }> {
  await ensurePlanCostsBackfilled();
  const cardCost = getSimCardCostEur() ?? 0;
  const pool = await getPool();
  const from = range.from ?? (range.to ? undefined : (brusselsDayStart(addDays(brusselsToday(), 1 - DEFAULT_CHART_DAYS)) ?? undefined));
  const { where, params } = liveOrdersWhere({ from, to: range.to });
  const [rows] = await pool.query<(RowDataPacket & { created_at: string; status: OrderStatus; amount: string; cost: string })[]>(
    `SELECT created_at, status, amount_eur AS amount,
            (CASE WHEN ${DELIVERED_SQL} THEN COALESCE(plan_cost_eur, 0) ELSE 0 END)
              + (CASE WHEN ${CARD_SHIPPED_SQL} THEN COALESCE(shipping_cost_eur, 0) + ${cardCost} ELSE 0 END) AS cost
     FROM orders WHERE ${where} ORDER BY created_at ASC`,
    params
  );
  const sales = rows.map((r) => ({ at: new Date(fromMySQLDateTime(r.created_at)), paid: r.status === "completed", revenue: Number(r.amount), cost: Number(r.cost) }));
  // Never draw days that haven't come yet, nor empty years before the first order.
  const endOfToday = brusselsDayStart(addDays(brusselsToday(), 1)) ?? new Date();
  const end = range.to && range.to < endOfToday ? range.to : endOfToday;
  const first = sales[0]?.at ?? end;
  const tooLong = !from || end.getTime() - from.getTime() > 370 * 86_400_000;
  return salesSeries(sales, tooLong ? first : from, end);
}

export async function getTopCountries(
  limit = 6,
  range: DateRange = {}
): Promise<{ countryName: string; countryCode: string; orders: number }[]> {
  const pool = await getPool();
  const { where, params } = liveOrdersWhere(range);
  const [rows] = await pool.query<
    (RowDataPacket & { countryName: string; countryCode: string; orders: number })[]
  >(
    `SELECT country_name AS countryName, country_code AS countryCode, COUNT(*) AS orders
     FROM orders
     WHERE status = 'completed' AND ${where} AND ${DATA_PLAN_SQL}
     GROUP BY country_code, country_name
     ORDER BY orders DESC
     LIMIT ?`,
    [...params, limit]
  );
  return rows.map((r) => ({ countryName: r.countryName, countryCode: r.countryCode, orders: r.orders }));
}

interface MessageRow extends RowDataPacket {
  id: number;
  sender_id: number;
  recipient_id: number | null;
  message: string;
  sent_at: string;
  is_team_broadcast: number;
  sender_name?: string | null;
}

function toMessage(row: MessageRow): Message {
  return {
    id: row.id,
    senderId: row.sender_id,
    senderName: row.sender_name ?? undefined,
    recipientId: row.recipient_id,
    message: row.message,
    sentAt: fromMySQLDateTime(row.sent_at),
    isTeamBroadcast: Boolean(row.is_team_broadcast),
  };
}

export async function createMessage(input: {
  senderId: number;
  recipientId: number | null;
  message: string;
  isTeamBroadcast: boolean;
}): Promise<Message> {
  const pool = await getPool();
  const nowDate = new Date();
  const [result] = await pool.query<ResultSetHeader>(
    "INSERT INTO messages (sender_id, recipient_id, message, sent_at, is_team_broadcast) VALUES (?, ?, ?, ?, ?)",
    [input.senderId, input.recipientId, input.message, toMySQLDateTime(nowDate), input.isTeamBroadcast ? 1 : 0]
  );
  return {
    id: result.insertId,
    senderId: input.senderId,
    recipientId: input.recipientId,
    message: input.message,
    sentAt: nowDate.toISOString(),
    isTeamBroadcast: input.isTeamBroadcast,
  };
}

export async function getDirectConversation(staffIdA: number, staffIdB: number): Promise<Message[]> {
  const pool = await getPool();
  const [rows] = await pool.query<MessageRow[]>(
    `SELECT messages.*, staff_members.name AS sender_name
     FROM messages
     LEFT JOIN staff_members ON staff_members.id = messages.sender_id
     WHERE is_team_broadcast = 0
       AND ((sender_id = ? AND recipient_id = ?) OR (sender_id = ? AND recipient_id = ?))
     ORDER BY sent_at ASC`,
    [staffIdA, staffIdB, staffIdB, staffIdA]
  );
  return rows.map(toMessage);
}

export async function getDirectMessagePartnerIds(staffId: number): Promise<number[]> {
  const pool = await getPool();
  const [rows] = await pool.query<(RowDataPacket & { partner_id: number | null })[]>(
    `SELECT DISTINCT CASE WHEN sender_id = ? THEN recipient_id ELSE sender_id END AS partner_id
     FROM messages
     WHERE is_team_broadcast = 0 AND (sender_id = ? OR recipient_id = ?)`,
    [staffId, staffId, staffId]
  );
  return rows.map((r) => r.partner_id).filter((id): id is number => id !== null);
}

export async function getTeamBroadcasts(): Promise<Message[]> {
  const pool = await getPool();
  const [rows] = await pool.query<MessageRow[]>(
    `SELECT messages.*, staff_members.name AS sender_name
     FROM messages
     LEFT JOIN staff_members ON staff_members.id = messages.sender_id
     WHERE is_team_broadcast = 1
     ORDER BY sent_at ASC`
  );
  return rows.map(toMessage);
}
