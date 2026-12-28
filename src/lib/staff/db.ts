import mysql from "mysql2/promise";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} environment variable is not set`);
  }
  return value;
}

function createPool(): mysql.Pool {
  return mysql.createPool({
    host: requireEnv("DB_HOST"),
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
    user: requireEnv("DB_USER"),
    password: requireEnv("DB_PASSWORD"),
    database: requireEnv("DB_NAME"),
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true,
  });
}

declare global {
  var __staffPool__: mysql.Pool | undefined;
  var __staffSchemaReady__: Promise<void> | undefined;
  var __staffSchemaRetryAt__: number | undefined;
}

// Created lazily (on first getPool() call, i.e. the first real request),
// never at module import time — Next.js imports this module graph while
// collecting build-time page data even for routes that never execute
// during the build, and eagerly requiring DB_HOST etc. there would fail
// the build in any environment without those vars set (e.g. local dev).
function getOrCreatePool(): mysql.Pool {
  if (!globalThis.__staffPool__) {
    globalThis.__staffPool__ = createPool();
  }
  return globalThis.__staffPool__;
}

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS staff_members (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('staff', 'admin') NOT NULL,
    profile_photo VARCHAR(512)
  )`,
  `CREATE TABLE IF NOT EXISTS shifts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    staff_id INT NOT NULL,
    login_time DATETIME NOT NULL,
    logout_time DATETIME,
    is_currently_active TINYINT(1) NOT NULL DEFAULT 1,
    FOREIGN KEY (staff_id) REFERENCES staff_members(id)
  )`,
  `CREATE TABLE IF NOT EXISTS tasks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    assigned_to INT,
    status ENUM('pending', 'in_progress', 'done') NOT NULL DEFAULT 'pending',
    due_date VARCHAR(32),
    created_by INT,
    FOREIGN KEY (assigned_to) REFERENCES staff_members(id),
    FOREIGN KEY (created_by) REFERENCES staff_members(id)
  )`,
  `CREATE TABLE IF NOT EXISTS complaints (
    id INT PRIMARY KEY AUTO_INCREMENT,
    customer_name VARCHAR(255) NOT NULL,
    subject VARCHAR(512) NOT NULL,
    status ENUM('open', 'resolved') NOT NULL DEFAULT 'open',
    created_at DATETIME NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    plan_name VARCHAR(255) NOT NULL,
    country_name VARCHAR(255) NOT NULL,
    country_code VARCHAR(8) NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    customer_email VARCHAR(255) NOT NULL,
    amount_eur DECIMAL(10,2) NOT NULL,
    status ENUM('completed', 'refunded', 'failed') NOT NULL DEFAULT 'completed',
    created_at DATETIME NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    sender_id INT NOT NULL,
    recipient_id INT,
    message TEXT NOT NULL,
    sent_at DATETIME NOT NULL,
    is_team_broadcast TINYINT(1) NOT NULL DEFAULT 0,
    FOREIGN KEY (sender_id) REFERENCES staff_members(id),
    FOREIGN KEY (recipient_id) REFERENCES staff_members(id)
  )`,
  // Widens the pre-existing orders.status enum so a real checkout can
  // insert a row the instant a Stripe Checkout Session is created (before
  // payment is known to succeed), rather than defaulting to 'completed'
  // before any money has actually moved. Re-running MODIFY COLUMN with an
  // identical definition is a no-op, so this is safe on every boot.
  `ALTER TABLE orders MODIFY COLUMN status ENUM('pending', 'completed', 'refunded', 'failed') NOT NULL DEFAULT 'pending'`,
  // Real SIM stock delivered by Transatel (see scripts/import-esims.mjs,
  // scripts/seed-sim-inventory.mjs and scripts/README.md). One row per
  // physical SIM or eSIM; `status` tracks whether it's been handed to a
  // customer, separately from Transatel's own status. Only sim_type 'esim'
  // rows are ever reserved for eSIM orders. msisdn is stored digits-only
  // (Transatel's order and inventory APIs reject a leading "+"); if it's
  // missing, provisioning looks it up via SIM Search. is_activated is
  // informational only: Service Provider Connect SIMs arrive pre-activated
  // and nothing branches on it.
  `CREATE TABLE IF NOT EXISTS sim_inventory (
    id INT PRIMARY KEY AUTO_INCREMENT,
    iccid VARCHAR(32) NOT NULL UNIQUE,
    msisdn VARCHAR(32) NULL,
    sim_type ENUM('esim', 'physical') NOT NULL DEFAULT 'physical',
    pin1 VARCHAR(16) NULL,
    puk1 VARCHAR(16) NULL,
    transatel_hlr_status VARCHAR(32) NULL,
    is_activated TINYINT(1) NOT NULL DEFAULT 0,
    status ENUM('available', 'assigned', 'retired') NOT NULL DEFAULT 'available',
    assigned_order_id INT NULL,
    created_at DATETIME NOT NULL,
    FOREIGN KEY (assigned_order_id) REFERENCES orders(id)
  )`,
  // Widens sim_inventory.status to add 'retired' — a non-destructive way to
  // permanently exclude a row from reserveEsimForOrder's
  // WHERE status = 'available' pick (see src/lib/transatel/inventory.ts)
  // without deleting the row or losing its assigned_order_id history (e.g.
  // the 10 demo/test SIMs that were wrongly assignable to real orders
  // before production stock existed — see orders 11 and 12). Re-running
  // MODIFY COLUMN with an identical definition is a no-op, so this is safe
  // on every boot, same as the orders.status widening above.
  `ALTER TABLE sim_inventory MODIFY COLUMN status ENUM('available', 'assigned', 'retired') NOT NULL DEFAULT 'available'`,
  // Every event Transatel's Data Stream webhook delivers (see
  // src/app/api/transatel/events/route.ts), keyed by Transatel's eventId so
  // a redelivered event is stored once. Informational only — no order
  // depends on an event arriving.
  `CREATE TABLE IF NOT EXISTS transatel_events (
    event_id VARCHAR(64) PRIMARY KEY,
    event_type VARCHAR(100) NOT NULL,
    msisdn VARCHAR(32) NULL,
    iccid VARCHAR(32) NULL,
    event_date DATETIME NULL,
    payload TEXT NOT NULL,
    received_at DATETIME NOT NULL
  )`,
  // An invited account has no password until its owner sets one through
  // the invite link (passwords are never set or emailed by an admin).
  `ALTER TABLE staff_members MODIFY COLUMN password_hash VARCHAR(255) NULL`,
  // One-time links for staff accounts: 'invite' (24h), 'password_reset'
  // (1h) and 'email_change' (24h, sent to the new address). Only a SHA-256
  // of the token is stored, so a database leak can't be turned into links.
  `CREATE TABLE IF NOT EXISTS staff_tokens (
    id INT PRIMARY KEY AUTO_INCREMENT,
    staff_id INT NOT NULL,
    purpose ENUM('invite', 'password_reset', 'email_change') NOT NULL,
    token_hash CHAR(64) NOT NULL UNIQUE,
    new_email VARCHAR(255) NULL,
    expires_at DATETIME NOT NULL,
    used_at DATETIME NULL,
    created_at DATETIME NOT NULL,
    INDEX (staff_id, purpose),
    FOREIGN KEY (staff_id) REFERENCES staff_members(id)
  )`,
  // Failed sign-in / reset attempts for rate limiting. `bucket` is a keyed
  // hash (of an email address or IP address, never the raw value), and
  // rows older than 24 hours are deleted as new ones are written.
  `CREATE TABLE IF NOT EXISTS auth_rate_limits (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    bucket CHAR(64) NOT NULL,
    attempted_at DATETIME NOT NULL,
    INDEX (bucket, attempted_at),
    INDEX (attempted_at)
  )`,
  // One-time sign-in links for customers ("My eSIMs"), stored as a SHA-256
  // of the token. Rows are deleted a day after they expire.
  `CREATE TABLE IF NOT EXISTS customer_login_tokens (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL,
    token_hash CHAR(64) NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    used_at DATETIME NULL,
    created_at DATETIME NOT NULL,
    INDEX (email),
    INDEX (expires_at)
  )`,
  // Google / Apple accounts connected to the email address their orders use,
  // after the owner confirmed it with an emailed link.
  `CREATE TABLE IF NOT EXISTS customer_identities (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    provider VARCHAR(16) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL,
    UNIQUE KEY provider_subject (provider, subject),
    INDEX (email)
  )`,
  // Last known Transatel status of each sold SIM, for the admin SIMs page
  // (refreshed on demand with read-only API calls, never on page load).
  // plans_json holds every plan seen on the SIM: product, status, dates
  // and data balances in KB. Never holds an activation code.
  `CREATE TABLE IF NOT EXISTS sim_status_snapshot (
    iccid VARCHAR(32) PRIMARY KEY,
    msisdn VARCHAR(32) NULL,
    sim_status VARCHAR(32) NULL,
    esim_profile_status VARCHAR(32) NULL,
    esim_profile_date VARCHAR(40) NULL,
    sim_activation_date VARCHAR(40) NULL,
    last_seen_date VARCHAR(40) NULL,
    last_origin_country VARCHAR(64) NULL,
    plan_status VARCHAR(32) NULL,
    plan_activation_date VARCHAR(40) NULL,
    plan_expiry_date VARCHAR(40) NULL,
    data_total_kb BIGINT NULL,
    data_remaining_kb BIGINT NULL,
    plans_json TEXT NULL,
    fetched_at DATETIME NULL,
    error VARCHAR(512) NULL,
    error_at DATETIME NULL
  )`,
  // Orders whose buyer accepted Meta cookies before checkout: the event_id
  // shared by the browser and server Purchase events (so Meta counts the
  // sale once), Meta's browser IDs and the browser's user agent, and when
  // the server Purchase was sent. Orders without consent have no row. Never
  // holds an IP address.
  `CREATE TABLE IF NOT EXISTS meta_order_consent (
    order_id INT PRIMARY KEY,
    event_id VARCHAR(64) NOT NULL,
    fbp VARCHAR(255) NULL,
    fbc VARCHAR(255) NULL,
    user_agent VARCHAR(512) NULL,
    consented_at DATETIME NOT NULL,
    capi_sent_at DATETIME NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id)
  )`,
  // Who did what in the admin panel: sign-ins, invites, deactivations,
  // email and password changes. No IP addresses.
  `CREATE TABLE IF NOT EXISTS admin_audit_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    actor_id INT NULL,
    action VARCHAR(64) NOT NULL,
    target_id INT NULL,
    detail VARCHAR(512) NULL,
    created_at DATETIME NOT NULL,
    INDEX (created_at)
  )`,
  // Customer support: a customer reports a problem with one of their SIMs
  // from their account; the admin panel shows it with the SIM's context and
  // staff answer in the same thread (support_messages).
  `CREATE TABLE IF NOT EXISTS support_tickets (
    id INT PRIMARY KEY AUTO_INCREMENT,
    customer_email VARCHAR(255) NOT NULL,
    order_id INT NOT NULL,
    iccid VARCHAR(32) NULL,
    category VARCHAR(32) NOT NULL,
    status ENUM('open', 'answered', 'resolved') NOT NULL DEFAULT 'open',
    admin_unread TINYINT(1) NOT NULL DEFAULT 1,
    customer_unread TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    INDEX (customer_email),
    INDEX (status, admin_unread),
    FOREIGN KEY (order_id) REFERENCES orders(id)
  )`,
  `CREATE TABLE IF NOT EXISTS support_messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    ticket_id INT NOT NULL,
    sender ENUM('customer', 'staff') NOT NULL,
    staff_id INT NULL,
    body TEXT NOT NULL,
    created_at DATETIME NOT NULL,
    INDEX (ticket_id),
    FOREIGN KEY (ticket_id) REFERENCES support_tickets(id)
  )`,
  // Customer reviews: one per paid order, shown on the site only once an
  // admin publishes it (rules in src/lib/reviews/rules.ts).
  `CREATE TABLE IF NOT EXISTS reviews (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL UNIQUE,
    rating TINYINT NOT NULL,
    comment TEXT NOT NULL,
    display_name VARCHAR(60) NOT NULL,
    locale VARCHAR(8) NULL,
    status ENUM('pending', 'approved', 'hidden') NOT NULL DEFAULT 'pending',
    hidden_reason VARCHAR(32) NULL,
    reply TEXT NULL,
    replied_at DATETIME NULL,
    moderated_by INT NULL,
    moderated_at DATETIME NULL,
    created_at DATETIME NOT NULL,
    INDEX (status, created_at),
    FOREIGN KEY (order_id) REFERENCES orders(id)
  ) DEFAULT CHARSET=utf8mb4`,
  // Who has been emailed a review request (once per address, ever) and who
  // asked us to stop.
  `CREATE TABLE IF NOT EXISTS review_requests (
    email VARCHAR(255) PRIMARY KEY,
    order_id INT NULL,
    claimed_at DATETIME NOT NULL,
    sent_at DATETIME NULL,
    opted_out_at DATETIME NULL
  ) DEFAULT CHARSET=utf8mb4`,
  // Every email an admin sent by hand to a customer (review request, "any
  // issues?" check, custom), so the list shows who was already written to.
  `CREATE TABLE IF NOT EXISTS customer_email_log (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    email VARCHAR(255) NOT NULL,
    kind VARCHAR(16) NOT NULL,
    sent_by INT NULL,
    sent_at DATETIME NOT NULL,
    INDEX (order_id),
    INDEX (email)
  ) DEFAULT CHARSET=utf8mb4`,
  // Percentage discounts on eSIM plans, made in the admin panel (src/lib/promo).
  `CREATE TABLE IF NOT EXISTS promo_codes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(32) NOT NULL UNIQUE,
    percent TINYINT UNSIGNED NOT NULL,
    max_uses INT NULL,
    expires_on DATE NULL,
    note VARCHAR(120) NULL,
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_by INT NULL,
    created_at DATETIME NOT NULL
  ) DEFAULT CHARSET=utf8mb4`,
  // SpeedNet Coins (src/lib/rewards): positive rows are earned ('earn',
  // 'referral'), negative rows spent ('spend'). Whether a row counts, and from
  // when, follows its order (paid, delivered, refunded), so nothing has to be
  // updated later.
  // One "your coins are waiting" email per order, and who asked for no more.
  `CREATE TABLE IF NOT EXISTS coin_reminders (
    order_id INT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    claimed_at DATETIME NOT NULL,
    sent_at DATETIME NULL
  ) DEFAULT CHARSET=utf8mb4`,
  // The "is everything all right?" email for SIMs not used after 3 days.
  `CREATE TABLE IF NOT EXISTS unused_sim_reminders (
    order_id INT PRIMARY KEY,
    outcome VARCHAR(16) NOT NULL,
    checked_at DATETIME NOT NULL
  ) DEFAULT CHARSET=utf8mb4`,
  // The "works only in its countries" email for SIMs seen outside them.
  `CREATE TABLE IF NOT EXISTS outside_coverage_reminders (
    order_id INT PRIMARY KEY,
    outcome VARCHAR(16) NOT NULL,
    checked_at DATETIME NOT NULL
  ) DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS coin_email_optouts (
    email VARCHAR(255) PRIMARY KEY,
    created_at DATETIME NOT NULL
  ) DEFAULT CHARSET=utf8mb4`,
  `CREATE TABLE IF NOT EXISTS coin_ledger (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL,
    kind ENUM('earn', 'referral', 'spend') NOT NULL,
    coins INT NOT NULL,
    order_id INT NOT NULL,
    created_at DATETIME NOT NULL,
    UNIQUE KEY order_kind (order_id, kind),
    INDEX (email),
    FOREIGN KEY (order_id) REFERENCES orders(id)
  ) DEFAULT CHARSET=utf8mb4`,
  // Each customer's "invite a friend" code.
  `CREATE TABLE IF NOT EXISTS referral_codes (
    email VARCHAR(255) PRIMARY KEY,
    code CHAR(6) NOT NULL UNIQUE,
    created_at DATETIME NOT NULL
  ) DEFAULT CHARSET=utf8mb4`,
  // A first order that used a friend's invite (the payment's first order).
  `CREATE TABLE IF NOT EXISTS referrals (
    order_id INT PRIMARY KEY,
    referrer_email VARCHAR(255) NOT NULL,
    friend_email VARCHAR(255) NOT NULL,
    discount_eur DECIMAL(10,2) NOT NULL,
    notified_at DATETIME NULL,
    created_at DATETIME NOT NULL,
    INDEX (referrer_email),
    INDEX (friend_email),
    FOREIGN KEY (order_id) REFERENCES orders(id)
  ) DEFAULT CHARSET=utf8mb4`,
  // Offer emails (src/lib/offers): people who ticked the box.
  `CREATE TABLE IF NOT EXISTS offer_subscribers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL UNIQUE,
    locale VARCHAR(8) NOT NULL,
    plan_ids VARCHAR(2600) NOT NULL,
    status ENUM('pending', 'confirmed', 'stopped', 'reminder') NOT NULL,
    created_at DATETIME NOT NULL,
    confirm_sent_at DATETIME NULL,
    confirmed_at DATETIME NULL,
    stopped_at DATETIME NULL,
    last_offer_at DATETIME NULL
  ) DEFAULT CHARSET=utf8mb4`,
  `ALTER TABLE offer_subscribers MODIFY COLUMN status ENUM('pending', 'confirmed', 'stopped', 'reminder') NOT NULL`,
  // Anonymous: only which plan was added to a cart, and when.
  `CREATE TABLE IF NOT EXISTS cart_adds (
    id INT PRIMARY KEY AUTO_INCREMENT,
    plan_id VARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL,
    INDEX (created_at)
  ) DEFAULT CHARSET=utf8mb4`,
];

// Columns added after a table already existed in production. Plain ADD
// COLUMN isn't idempotent on MySQL versions before 8.0.29 (no IF NOT EXISTS
// support), and Hostinger's MySQL version isn't guaranteed, so existence
// is checked via information_schema first (see ensureColumns).
type NewColumn = { name: string; ddl: string };

const SIM_INVENTORY_NEW_COLUMNS: NewColumn[] = [
  { name: "is_activated", ddl: "TINYINT(1) NOT NULL DEFAULT 0" },
];

const STAFF_MEMBERS_NEW_COLUMNS: NewColumn[] = [
  { name: "last_login_at", ddl: "DATETIME NULL" },
  // Set instead of deleting an account, so its history (shifts, tasks,
  // messages, audit log) stays intact. A deactivated account can't sign in.
  { name: "deactivated_at", ddl: "DATETIME NULL" },
  // Embedded in the session cookie; bumping it signs the account out
  // everywhere (password change, deactivation).
  { name: "session_version", ddl: "INT NOT NULL DEFAULT 0" },
  { name: "invited_by", ddl: "INT NULL" },
  { name: "created_at", ddl: "DATETIME NULL" },
  // Set when an admin deletes a deactivated account. The row stays so its
  // history (shifts, tasks, messages, audit log) keeps pointing at a name,
  // but it's hidden everywhere and its email is freed for a new invite.
  { name: "removed_at", ddl: "DATETIME NULL" },
];

// The visitor's country, from their device's time zone (src/lib/offers).
const CART_ADDS_NEW_COLUMNS: NewColumn[] = [{ name: "country", ddl: "CHAR(2) NULL" }];

// When the one automatic offer went out (src/lib/offers/auto.ts).
const REVIEW_REQUESTS_NEW_COLUMNS: NewColumn[] = [
  // When the one reminder (a few days after the first email) went out.
  { name: "reminded_at", ddl: "DATETIME NULL" },
];

const OFFER_SUBSCRIBERS_NEW_COLUMNS: NewColumn[] = [
  { name: "auto_offer_at", ddl: "DATETIME NULL" },
  // The three reminder emails (src/lib/offers/reminders.ts).
  { name: "reminder_start", ddl: "DATETIME NULL" },
  { name: "reminder_stage", ddl: "TINYINT NOT NULL DEFAULT 0" },
  { name: "reminder_sent_at", ddl: "DATETIME NULL" },
];
// 1: the code only works while the order still earns something (automatic offers).
const PROMO_CODES_NEW_COLUMNS: NewColumn[] = [
  { name: "keep_profit", ddl: "TINYINT(1) NOT NULL DEFAULT 0" },
  { name: "archived_at", ddl: "DATETIME NULL" },
];

const ORDERS_NEW_COLUMNS: NewColumn[] = [
  { name: "plan_id", ddl: "VARCHAR(255) NULL" },
  { name: "stripe_checkout_session_id", ddl: "VARCHAR(255) NULL" },
  { name: "stripe_payment_intent_id", ddl: "VARCHAR(255) NULL" },
  { name: "iccid", ddl: "VARCHAR(255) NULL" },
  { name: "lpa_activation_code", ddl: "VARCHAR(255) NULL" },
  { name: "msisdn", ddl: "VARCHAR(32) NULL" },
  // Transatel's reference for the product order placed on the order's
  // SIM. Once set, provisioning never places a second order for it.
  { name: "transatel_order_id", ddl: "VARCHAR(64) NULL" },
  // Tracks Transatel-side provisioning independently of `status` (which
  // is payment status only): 'pending' until claimed, 'activating' while a
  // provisioning attempt runs, then 'provisioned' or 'failed'. See
  // src/lib/transatel/provisioning.ts.
  { name: "provisioning_status", ddl: "ENUM('pending', 'activating', 'provisioned', 'failed') NOT NULL DEFAULT 'pending'" },
  // Unused since Transatel SPC SIMs arrive pre-activated (we never call the
  // activation API); kept so existing rows aren't altered.
  { name: "transatel_activation_transaction_id", ddl: "VARCHAR(64) NULL" },
  // Set inside completeProvisioning() the moment a paid order's plan is
  // confirmed live on the SIM — distinct from created_at (order/checkout
  // time). Nothing previously recorded when provisioning actually finished.
  { name: "provisioned_at", ddl: "DATETIME NULL" },
  // When the current provisioning attempt claimed the order, so an attempt
  // that died mid-way ('activating' for too long) can be retried by an
  // admin.
  { name: "provisioning_started_at", ddl: "DATETIME NULL" },
  // Unguessable token for the customer's private order page
  // (/[locale]/order/[token]), which shows their eSIM activation code and
  // QR code. Treat it like a password: anyone with the link can see them.
  { name: "access_token", ddl: "VARCHAR(64) NULL" },
  // Site language the customer checked out in (en/fr/es), so emails link
  // to their order page in that language.
  { name: "locale", ddl: "VARCHAR(8) NULL" },
  // Set once the "your eSIM is ready" email was accepted by Resend, so a
  // provisioning retry never emails the customer twice.
  { name: "confirmation_email_sent_at", ddl: "DATETIME NULL" },
  // ISO country code of the card's billing address, from Stripe Checkout
  // (customer_details.address.country). Only the country is kept — never
  // the rest of the address, and never the customer's IP address.
  { name: "billing_country", ddl: "CHAR(2) NULL" },
  // When the customer ticked the checkout box agreeing to immediate
  // delivery and acknowledging the loss of their 14-day EU withdrawal right
  // once the eSIM is delivered (only asked once the legal pages are live).
  { name: "withdrawal_consent_at", ddl: "DATETIME NULL" },
  // What the plan cost us at Transatel (wholesale, excl. VAT) when the order
  // was placed, so past orders keep their real cost when the grid changes.
  // Only counted as a cost once the eSIM is delivered (provisioned).
  { name: "plan_cost_eur", ddl: "DECIMAL(10,2) NULL" },
  // Stripe's processing fee for the payment, from its balance transaction.
  { name: "stripe_fee_eur", ddl: "DECIMAL(10,2) NULL" },
  // Set when an admin removes a paid order from the dashboard's "needing
  // attention" list (refunded, or resolved some other way). The order and
  // its payment record are kept; only the dashboard alert goes away.
  { name: "attention_dismissed_at", ddl: "DATETIME NULL" },
  // What the order sells: 'esim' (a new eSIM, every order before physical
  // SIMs existed), 'physical_sim' (a SIM card shipped by post — never goes
  // through eSIM provisioning) or 'topup' (a data plan added to a SIM the
  // customer already has; its ICCID is in orders.iccid from the start).
  { name: "product_type", ddl: "VARCHAR(16) NOT NULL DEFAULT 'esim'" },
  // Physical SIM shipping: address as JSON from Stripe Checkout, its country
  // on its own for filtering, and the parcel's progress.
  { name: "shipping_address", ddl: "TEXT NULL" },
  { name: "shipping_country", ddl: "CHAR(2) NULL" },
  { name: "shipping_eur", ddl: "DECIMAL(10,2) NULL" },
  { name: "shipping_status", ddl: "VARCHAR(16) NULL" },
  { name: "shipped_at", ddl: "DATETIME NULL" },
  { name: "delivered_at", ddl: "DATETIME NULL" },
  { name: "tracking_number", ddl: "VARCHAR(100) NULL" },
  { name: "shipped_by", ddl: "INT NULL" },
  // What posting this card really cost us (EUR), typed when staff mark it shipped.
  { name: "shipping_cost_eur", ddl: "DECIMAL(10,2) NULL" },
  // Set when the delivery name and street address were deleted for privacy
  // (see src/lib/checkout/shipping-retention.ts).
  { name: "shipping_address_deleted_at", ddl: "DATETIME NULL" },
  // The promo code used and what it took off; amount_eur is what was paid.
  { name: "promo_code", ddl: "VARCHAR(32) NULL" },
  { name: "discount_eur", ddl: "DECIMAL(10,2) NULL" },
  // Asked for at checkout; orders placed before that have none.
  { name: "customer_phone", ddl: "VARCHAR(32) NULL" },
  // Set for people who refused reminders while checkout still had a box for it.
  { name: "no_reminders", ddl: "TINYINT(1) NOT NULL DEFAULT 0" },
  // Set when an admin archives the order: it leaves the admin lists but stays
  // in the database and in every business figure.
  { name: "archived_at", ddl: "DATETIME NULL" },
];

// A connection-level failure (database down, wrong credentials) is not a
// migration problem: it's thrown so the caller fails and the next request
// retries, exactly as any query would.
function isConnectionError(error: unknown): boolean {
  const e = error as { fatal?: boolean; code?: string };
  return e?.fatal === true || ["ECONNREFUSED", "ETIMEDOUT", "ENOTFOUND", "ECONNRESET", "ER_ACCESS_DENIED_ERROR", "ER_DBACCESS_DENIED_ERROR"].includes(e?.code ?? "");
}

type Step = (label: string, run: () => Promise<unknown>) => Promise<void>;

async function ensureColumns(pool: mysql.Pool, table: string, columns: NewColumn[], step: Step): Promise<void> {
  let existing: Set<string> | null = null;
  await step(`read columns of ${table}`, async () => {
    const [rows] = await pool.query<(mysql.RowDataPacket & { COLUMN_NAME: string })[]>(
      `SELECT COLUMN_NAME FROM information_schema.columns
       WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?`,
      [table]
    );
    existing = new Set(rows.map((r) => r.COLUMN_NAME));
  });
  if (!existing) return;
  for (const column of columns) {
    if (!(existing as Set<string>).has(column.name)) {
      await step(`add ${table}.${column.name}`, () => pool.query(`ALTER TABLE ${table} ADD COLUMN ${column.name} ${column.ddl}`));
    }
  }
}

/**
 * Runs every migration step independently: a step that fails (say, a new
 * feature's table) is logged and retried a minute later, and only breaks
 * the feature that needs it — never checkout, provisioning or sign-in,
 * whose tables already exist. Returns how many steps failed.
 */
async function ensureSchema(pool: mysql.Pool): Promise<number> {
  let failures = 0;
  const step: Step = async (label, run) => {
    try {
      await run();
    } catch (error) {
      if (isConnectionError(error)) throw error;
      failures++;
      console.error(`[db] Schema step failed (${label}); will retry in a minute:`, error);
    }
  };
  for (const statement of SCHEMA_STATEMENTS) {
    await step(statement.trim().split("\n")[0].replace(/\s*\($/, ""), () => pool.query(statement));
  }
  await ensureColumns(pool, "staff_members", STAFF_MEMBERS_NEW_COLUMNS, step);
  await ensureColumns(pool, "orders", ORDERS_NEW_COLUMNS, step);
  await ensureColumns(pool, "cart_adds", CART_ADDS_NEW_COLUMNS, step);
  await ensureColumns(pool, "offer_subscribers", OFFER_SUBSCRIBERS_NEW_COLUMNS, step);
  await ensureColumns(pool, "review_requests", REVIEW_REQUESTS_NEW_COLUMNS, step);
  await ensureColumns(pool, "promo_codes", PROMO_CODES_NEW_COLUMNS, step);
  await ensureColumns(pool, "sim_inventory", SIM_INVENTORY_NEW_COLUMNS, step);
  return failures;
}

const SCHEMA_RETRY_MS = 60_000;

export async function getPool(): Promise<mysql.Pool> {
  const pool = getOrCreatePool();
  const retryAt = globalThis.__staffSchemaRetryAt__;
  if (!globalThis.__staffSchemaReady__ || (retryAt !== undefined && Date.now() >= retryAt)) {
    globalThis.__staffSchemaRetryAt__ = undefined;
    globalThis.__staffSchemaReady__ = ensureSchema(pool).then(
      (failures) => {
        if (failures > 0) globalThis.__staffSchemaRetryAt__ = Date.now() + SCHEMA_RETRY_MS;
      },
      (error) => {
        // Couldn't reach the database at all: forget this attempt so the
        // next request retries, instead of failing until a restart.
        globalThis.__staffSchemaReady__ = undefined;
        throw error;
      }
    );
  }
  await globalThis.__staffSchemaReady__;
  return pool;
}

// DATETIME columns are stored and read as plain UTC wall-clock strings
// (dateStrings: true above) so round-tripping never depends on the
// server's or driver's local timezone interpretation.
export function toMySQLDateTime(date: Date): string {
  return date.toISOString().slice(0, 19).replace("T", " ");
}

export function fromMySQLDateTime(value: string): string;
export function fromMySQLDateTime(value: string | null): string | null;
export function fromMySQLDateTime(value: string | null): string | null {
  if (!value) return null;
  return `${value.replace(" ", "T")}.000Z`;
}
