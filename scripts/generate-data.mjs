import fs from "node:fs";
import { ALPHA3_TO_ALPHA2 } from "./iso-alpha3-to-alpha2.mjs";

const plans = JSON.parse(fs.readFileSync(new URL("./source/plans.json", import.meta.url)));
const zones = JSON.parse(fs.readFileSync(new URL("./source/zones.json", import.meta.url)));
const matchData = JSON.parse(fs.readFileSync(new URL("./country-match.json", import.meta.url)));
const { classification } = JSON.parse(
  fs.readFileSync(new URL("./region-classification.json", import.meta.url)),
);
const newPhotos = JSON.parse(fs.readFileSync(new URL("./country-photos.json", import.meta.url)));

// Our own destination photos (Unsplash, picked per country; credits in
// scripts/destination-photo-credits.json) win over the older Wikimedia links.
const destinationPhoto = (slug) =>
  fs.existsSync(new URL(`../public/destinations/${slug}.webp`, import.meta.url)) ? `/destinations/${slug}.webp` : undefined;

// Countries Transatel's live catalogue states for a zone's plans but the price
// grid leaves out of that zone's list. Checked 25 Nov 2026 on all eight Global
// Plus plans; added on the owner's instruction. A grid that lists them itself
// makes these entries do nothing.
const ZONE_ADDITIONS = {
  WORLD: [
    { code: "GUF", name: "French Guiana" },
    { code: "ZWE", name: "Zimbabwe" },
  ],
};
for (const [zone, additions] of Object.entries(ZONE_ADDITIONS)) {
  for (const country of additions) {
    if (zones[zone].some((c) => c.code === country.code)) continue;
    // The grid lists countries in code order: keep it that way.
    const next = zones[zone].findIndex((c) => c.code > country.code);
    zones[zone].splice(next === -1 ? zones[zone].length : next, 0, country);
  }
}

// Transatel's grid can repeat rows in a zone's list (WORLD ends with five
// countries a second time): list and count every country once.
for (const [zone, members] of Object.entries(zones)) {
  // The grid still lists the Netherlands Antilles, dissolved in 2010. Its islands
  // (Curaçao, Bonaire, Sint Maarten) are in the same lists under their own names.
  zones[zone] = [...new Map(members.filter((c) => c.code !== "ANT").map((c) => [c.code, c])).values()];
}

// -- Existing 32 hand-curated countries keep their existing slug/photo/tagline/speed. --
const CURATED = JSON.parse(fs.readFileSync(new URL("./curated-countries.json", import.meta.url)));
const curatedByCode = new Map(CURATED.map((c) => [c.iso3, c]));

// Transatel spells some countries differently from everyone else.
const COUNTRY_NAME_FIXES = { Nambia: "Namibia" };

function slugify(name) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[()]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const areaToCountry = new Map(matchData.matched.map((m) => [m.area, m]));

// -- Build the country list --
const countries = [];
const slugByCode = new Map();
for (const m of matchData.matched) {
  const curated = curatedByCode.get(m.code);
  const iso2 = ALPHA3_TO_ALPHA2[m.code];
  const zoneName = COUNTRY_NAME_FIXES[m.zoneName] ?? m.zoneName;
  const slug = curated ? curated.slug : slugify(zoneName);
  slugByCode.set(m.code, slug);
  countries.push({
    slug,
    name: curated ? curated.name : zoneName,
    region: classification[m.code],
    iso: iso2,
    heroImage: destinationPhoto(slug) ?? (curated ? curated.heroImage : newPhotos[m.code]),
    tagline: curated ? curated.tagline : `Instant eSIM data for ${curated ? curated.name : zoneName}.`,
    speed: curated ? curated.speed : "4G/5G",
    networks: ["SpeedNetRDC"],
    networkCount: 1,
    popular: curated ? true : false,
    code3: m.code, // kept only for downstream plan-mapping in this script, not part of the app's Country type
  });
}
countries.sort((a, b) => a.name.localeCompare(b.name));

// -- Region definitions: plans.json area -> our region slug --
const REGION_AREA_MAP = {
  AFRICA: "africa",
  "BEST AFRICA": "africa",
  ASIA: "asia",
  "BEST ASIA": "asia",
  "MALAYSIA + SINGAPORE": "asia",
  CARIBBEAN: "caribbean",
  "BEST CARIBBEAN": "caribbean",
  EUROPE: "europe",
  "EUROPE EXTENDED": "europe",
  MEDITERRANEAN: "europe",
  "SCANDINAVIA & BALTIC": "europe",
  "BEST LATAM": "latin-america",
  "MIDDLE EAST": "middle-east",
  "BEST MIDDLE EAST": "middle-east",
  OCEANIA: "oceania",
  "AUSTRALIA+NZL": "oceania",
  "NORTH AMERICA": "north-america",
  AMERICAS: "americas",
};

const REGION_ZONE_SOURCE = {
  africa: "AFRICA",
  asia: "ASIA",
  caribbean: "CARIBBEAN",
  europe: "EU EXTENDED",
  "latin-america": "BEST LATAM",
  "middle-east": "MIDDLE EAST",
  oceania: "OCEANIA",
  "north-america": "NORTH AMERICA",
  americas: "AMERICA",
};

const REGION_DISPLAY_NAME = {
  africa: "Africa",
  asia: "Asia",
  caribbean: "Caribbean",
  europe: "Europe",
  "latin-america": "Latin America",
  "middle-east": "Middle East",
  oceania: "Oceania",
  "north-america": "North America",
  americas: "The Americas",
  global: "Global",
};

/**
 * Each Transatel area is its own product: the "Best" areas and the named
 * sub-areas cover fewer countries than their region. Every plan lists the
 * countries of ITS area (from zones.json) and gets its own name, so two
 * different plans never look the same. Smaller/cheaper area = the region's
 * name; the bigger one = "Plus" (like Global / Global Plus). `zone` is the
 * key for translated names (messages: regions.<zone>).
 */
const AREA_ZONE = {
  AFRICA: { zone: "africa-plus", name: "Africa Plus", zoneKey: "AFRICA" },
  "BEST AFRICA": { zone: "africa", name: "Africa", zoneKey: "BEST AFRICA" },
  ASIA: { zone: "asia-plus", name: "Asia Plus", zoneKey: "ASIA" },
  "BEST ASIA": { zone: "asia", name: "Asia", zoneKey: "BEST ASIA" },
  "MALAYSIA + SINGAPORE": { zone: "malaysia-singapore", name: "Malaysia & Singapore", countries: ["Malaysia", "Singapore"] },
  CARIBBEAN: { zone: "caribbean-plus", name: "Caribbean Plus", zoneKey: "CARIBBEAN" },
  "BEST CARIBBEAN": { zone: "french-caribbean", name: "French Caribbean & Guiana", zoneKey: "BEST CARIBBEAN" },
  EUROPE: { zone: "europe", name: "Europe", zoneKey: "EU28PLUS (EUROPE)" },
  "EUROPE EXTENDED": { zone: "europe-plus", name: "Europe Plus", zoneKey: "EU EXTENDED" },
  // Morocco and Tunisia left this zone in the 24 Nov 2026 grid, so the name no longer mentions them.
  MEDITERRANEAN: { zone: "europe-mediterranean", name: "Europe & Mediterranean", zoneKey: "MEDITERRANEAN" },
  "SCANDINAVIA & BALTIC": { zone: "scandinavia-baltics", name: "Scandinavia & Baltics", zoneKey: "SCANDINAVIA  & BALTIC" },
  "BEST LATAM": { zone: "latin-america", name: "Latin America", zoneKey: "BEST LATAM" },
  "MIDDLE EAST": { zone: "middle-east-plus", name: "Middle East Plus", zoneKey: "MIDDLE EAST" },
  "BEST MIDDLE EAST": { zone: "middle-east", name: "Middle East", zoneKey: "BEST MIDDLE EAST" },
  OCEANIA: { zone: "oceania", name: "Oceania", zoneKey: "OCEANIA" },
  "AUSTRALIA+NZL": { zone: "australia-new-zealand", name: "Australia & New Zealand", zoneKey: "ANZ" },
  "NORTH AMERICA": { zone: "north-america", name: "North America", zoneKey: "NORTH AMERICA" },
  AMERICAS: { zone: "americas", name: "The Americas", zoneKey: "AMERICA" },
};

function areaCountries(info) {
  return info.countries ?? zones[info.zoneKey].map((c) => c.name);
}

// --- Pricing ------------------------------------------------------------------
// Price = Transatel wholesale × a margin that shrinks as plans get more
// expensive, never less than €2.50 above cost; the checkout then adds its 5%
// "taxes & fees" line, so the target is divided by 1.05. Prices end in .99.
// (Price audit, 2026-11-12, option B. Option A = cap at Transatel's
// recommended consumer price: see PRICING_RULE below.)
const PRICING_RULE = "tiered"; // "tiered" (option B) | "transatel-cap" (option A) | "legacy" (the old ×2.5 prices)
const CHECKOUT_FEE = 1.05;
const end99 = (x) => Math.max(0.99, Math.ceil(x) - 0.01);
function ruleRetail(p) {
  const w = p.wholesale_price_excl_vat_eur;
  if (PRICING_RULE === "legacy" || typeof w !== "number") return p.recommended_retail_price_eur;
  if (PRICING_RULE === "transatel-cap") {
    const cap = p.retail_price_incl_vat_eur / CHECKOUT_FEE;
    return cap >= w * 1.15 ? Math.min(p.recommended_retail_price_eur, end99(cap)) : p.recommended_retail_price_eur;
  }
  const margin = w <= 5 ? 2.5 : w <= 10 ? 2.0 : w <= 20 ? 1.7 : 1.5;
  // The rule fixes overpricing; it never raises a plan above its old price.
  return Math.min(p.recommended_retail_price_eur, end99(Math.max(w * margin, w + 2.5) / CHECKOUT_FEE));
}

// Price guard (owner, 2026-11-20). The margin steps above can make a price move
// the wrong way when a plan's wholesale price changes: dearer for customers
// although it got cheaper for us, or cheaper although it got dearer. So, compared
// with the PREVIOUS grid (the one before the grid being imported):
//   - wholesale fell  -> the retail price never goes up (the old retail stays);
//   - wholesale rose  -> the retail price never goes down (the old retail stays).
// Point PREVIOUS_GRID at the grid before the one in scripts/source when a new grid
// is imported (the old files are archived in scripts/source/archive-<date>).
const PREVIOUS_GRID = new URL("./source/archive-2026-10-27/plans.json", import.meta.url);
const previousGrid = fs.existsSync(PREVIOUS_GRID)
  ? new Map(JSON.parse(fs.readFileSync(PREVIOUS_GRID, "utf8")).map((p) => [p.technical_reference, p]))
  : new Map();
const priceGuardKept = [];

// Prices agreed by hand (30 Dec 2026) win over the rule. They already allow for
// the 10% welcome discount. Stop if a new grid makes one of them sell at a loss.
const { prices: AGREED_PRICES, keepHidden } = JSON.parse(fs.readFileSync(new URL("./agreed-prices.json", import.meta.url), "utf8"));
const KEEP_HIDDEN = new Set(keepHidden);
function agreedPrice(p) {
  const price = AGREED_PRICES[p.technical_reference];
  if (price === undefined) return undefined;
  const paid = price * 0.9;
  const kept = paid / 1.21 - p.wholesale_price_excl_vat_eur - (paid * 0.015 + 0.25);
  if (!(kept > 0)) throw new Error(`Agreed price of ${p.technical_reference} (${price}) loses money after the 10% discount`);
  return price;
}

function priceFor(p) {
  const agreed = agreedPrice(p);
  if (agreed !== undefined) return agreed;
  const fresh = ruleRetail(p);
  if (PRICING_RULE !== "tiered") return fresh;
  const prev = previousGrid.get(p.technical_reference);
  const w = p.wholesale_price_excl_vat_eur;
  const wOld = prev?.wholesale_price_excl_vat_eur;
  if (typeof w !== "number" || typeof wOld !== "number") return fresh;
  const oldRetail = ruleRetail(prev);
  if ((w < wOld && fresh > oldRetail) || (w > wOld && fresh < oldRetail)) {
    priceGuardKept.push(`${p.technical_reference.replace("WW_901O_STACK_ONEOFF_", "")}: wholesale ${wOld} -> ${w}, retail would be ${fresh}, kept ${oldRetail}`);
    return oldRetail;
  }
  return fresh;
}

// "Unlimited" plans all have a fair-use limit, in the reference: …_FUP20 = 20 GB.
function fairUseGb(p) {
  const m = /_FUP(\d+)/.exec(p.technical_reference);
  return p.unlimited_data && m ? Number(m[1]) : undefined;
}

// UK also carries the Channel-Islands-only plans (no clean home elsewhere).
const FOLD_INTO_COUNTRY = {
  "ILE OF MAN + CHANNEL ISLANDS": "GBR",
  "ISLE OF MAN + CHANNEL ISLANDS": "GBR", // spelled this way since the 27 Oct 2026 grid
};

function daysLabel(days) {
  return days === 1 ? "1 Day" : `${days} Days`;
}

function dataLabel(gb, unlimited) {
  return unlimited ? "Unlimited" : gb < 1 ? `${Math.round(gb * 1000)}MB` : `${gb}GB`;
}

// A handful of "500MB" plans have data_gb: null in the source (the value only
// appears in the free-text description) — recover it from there.
// Transatel's "unlimited" plans stop at their fair-use amount (the SIM shows
// "used of 30 GB"), so we sell and name them as that amount, never "Unlimited".
function resolveDataGb(p) {
  if (p.unlimited_data) return fairUseGb(p) ?? null;
  if (p.data_gb !== null) return p.data_gb;
  const match = /([\d.]+)\s*MB/i.exec(p.description);
  if (match) return Number(match[1]) / 1000;
  console.warn("Could not resolve data_gb for", p.technical_reference, p.description);
  return 0;
}

function bestValueFlags(group) {
  // Mark the lowest EUR-per-GB finite-data plan in the group as best value.
  let best = null;
  for (const p of group) {
    if (p.dataAmountGb === "unlimited") continue;
    const perGb = p.price / p.dataAmountGb;
    if (!best || perGb < best.perGb) best = { plan: p, perGb };
  }
  if (best) best.plan.bestValue = true;
}

// In Transatel's price grid but missing from (or not sellable in) our
// account's live OCS catalogue, so an order would fail with PRODUCT_NOT_FOUND
// after the customer has paid. Never sold. The list lives in
// scripts/not-in-catalog.json and is kept current by `npm run catalog:guard`.
const NOT_IN_TRANSATEL_CATALOG = new Set(
  JSON.parse(fs.readFileSync(new URL("./not-in-catalog.json", import.meta.url))).ids,
);

const skippedNullPrice = [];
const skippedNotInCatalog = [];
const excludedRecurring = [];
const outPlans = [];

for (const p of plans) {
  if (NOT_IN_TRANSATEL_CATALOG.has(p.technical_reference)) {
    skippedNotInCatalog.push(p.technical_reference);
    continue;
  }
  if (p.bundle_type !== "One-Off") {
    excludedRecurring.push(p.technical_reference);
    continue;
  }
  if (p.recommended_retail_price_eur === null) {
    skippedNullPrice.push(p.description);
    continue;
  }

  // A plan whose price was raised by hand must never be tagged as a price drop.
  const badge = p.status === "Price drop" && AGREED_PRICES[p.technical_reference] === undefined ? "price-drop" : p.status === "New" ? "new" : undefined;
  // A handful of "One-Off" plans (long-validity global bundles) specify
  // duration_months instead of duration_days — normalize to days (×30).
  const validityDays = p.duration_days ?? p.duration_months * 30;
  const resolvedGb = resolveDataGb(p);
  const base = {
    id: p.technical_reference,
    dataAmountGb: resolvedGb ?? "unlimited",
    validityDays,
    price: priceFor(p),
    // Status "Closed" in the grid = Transatel stopped offering the plan. It is
    // never sold again but customers who already bought it keep their order
    // page and coverage (see retired-plans.json below).
    ...(p.status === "Closed" ? { retired: true } : {}),
    network: "SpeedNetRDC",
    speed: "4G/5G",
    hotspot: true,
    badge,
  };

  if (p.area === "WORLD" || p.area === "BEST WORLD") {
    const globalTier = p.is_budget_global_tier ? "budget" : "premium";
    const zoneKey = p.is_budget_global_tier ? "BEST WORLD" : "WORLD";
    outPlans.push({
      ...base,
      scope: "global",
      regionSlug: "global",
      globalTier,
      name: `${globalTier === "budget" ? "Global" : "Global Plus"} ${dataLabel(resolvedGb, resolvedGb === null)} / ${daysLabel(validityDays)}`,
      countriesIncluded: zones[zoneKey].map((c) => c.name),
    });
    continue;
  }

  const regionSlug = REGION_AREA_MAP[p.area];
  if (regionSlug) {
    const area = AREA_ZONE[p.area];
    if (!area) throw new Error(`No zone mapping for regional area ${p.area}`);
    outPlans.push({
      ...base,
      scope: "regional",
      regionSlug,
      zone: area.zone,
      zoneName: area.name,
      name: `${area.name} ${dataLabel(resolvedGb, resolvedGb === null)} / ${daysLabel(validityDays)}`,
      countriesIncluded: areaCountries(area),
    });
    continue;
  }

  // Single-country plan (including the ones folded into an existing country).
  const foldCode = FOLD_INTO_COUNTRY[p.area];
  const match = foldCode
    ? matchData.matched.find((m) => m.code === foldCode)
    : areaToCountry.get(p.area);
  if (!match) {
    console.warn("UNMAPPED AREA:", p.area, p.technical_reference);
    continue;
  }
  const slug = slugByCode.get(match.code);
  const countryName = countries.find((c) => c.slug === slug).name;
  if (p.area === "ILE OF MAN + CHANNEL ISLANDS" || p.area === "ISLE OF MAN + CHANNEL ISLANDS") {
    outPlans.push({
      ...base,
      scope: "country",
      countrySlug: slug,
      zone: "isle-of-man-channel-islands",
      zoneName: "Isle of Man & Channel Islands",
      name: `Isle of Man & Channel Islands ${dataLabel(resolvedGb, resolvedGb === null)} / ${daysLabel(validityDays)}`,
      countriesIncluded: ["Isle of Man", "Jersey", "Guernsey"],
    });
    continue;
  }
  outPlans.push({
    ...base,
    scope: "country",
    countrySlug: slug,
    name: `${countryName} ${dataLabel(resolvedGb, resolvedGb === null)} / ${daysLabel(validityDays)}`,
    countriesIncluded: [countryName],
  });
}

// Closed plans leave the sale list here; they are written to retired-plans.json.
const retiredPlans = [];
for (let i = outPlans.length - 1; i >= 0; i--) {
  if (outPlans[i].retired) {
    const [plan] = outPlans.splice(i, 1);
    delete plan.retired;
    retiredPlans.unshift(plan);
  }
}

// Hide plans another plan of the same product beats on every point (at least
// as much data — counting an unlimited plan's fair-use limit — at least as
// many days, for no more money): nobody should buy them.
const productKey = (p) =>
  p.scope === "country" ? `c:${p.countrySlug}:${p.zone ?? ""}` : p.scope === "regional" ? `r:${p.zone}` : `g:${p.globalTier}`;
const effectiveGb = (p) => (p.dataAmountGb === "unlimited" ? p.fairUseGb ?? Infinity : p.dataAmountGb);
const hiddenDominated = [];
for (let i = outPlans.length - 1; i >= 0; i--) {
  const a = outPlans[i];
  if (KEEP_HIDDEN.has(a.id)) {
    hiddenDominated.push(`${a.name} (€${a.price}) — kept hidden (agreed-prices.json)`);
    outPlans.splice(i, 1);
    continue;
  }
  const beatenBy = outPlans.find(
    (b) =>
      b !== a &&
      productKey(b) === productKey(a) &&
      effectiveGb(b) >= effectiveGb(a) &&
      b.validityDays >= a.validityDays &&
      b.price <= a.price &&
      (effectiveGb(b) > effectiveGb(a) || b.validityDays > a.validityDays || b.price < a.price),
  );
  if (beatenBy) {
    hiddenDominated.push(`${a.name} (€${a.price}) — beaten by ${beatenBy.name} (€${beatenBy.price})`);
    outPlans.splice(i, 1);
  }
}

// Compute best-value ribbon per natural group (country / region / global tier).
const groups = new Map();
for (const p of outPlans) {
  const key =
    p.scope === "country" ? `c:${p.countrySlug}:${p.zone ?? ""}` : p.scope === "regional" ? `r:${p.zone}` : `g:${p.globalTier}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(p);
}
for (const group of groups.values()) bestValueFlags(group);

// -- Regions (excludes "global", which the app treats as a dedicated page, not a RegionSlug entry) --
const outRegions = [];
for (const [slug, zoneKey] of Object.entries(REGION_ZONE_SOURCE)) {
  const regionPlans = outPlans.filter((p) => p.scope === "regional" && p.regionSlug === slug);
  const fromPrice = Math.min(...regionPlans.map((p) => p.price));
  outRegions.push({
    slug,
    name: REGION_DISPLAY_NAME[slug],
    countryCount: zones[zoneKey].length,
    fromPrice: Math.round(fromPrice * 100) / 100,
  });
}

// -- fromPrice per country, for country cards --
for (const c of countries) {
  const countryPlans = outPlans.filter((p) => p.scope === "country" && p.countrySlug === c.slug);
  c.fromPrice = countryPlans.length ? Math.round(Math.min(...countryPlans.map((p) => p.price)) * 100) / 100 : null;
  delete c.code3;
}

const outDir = new URL("../src/data/generated/", import.meta.url);
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(new URL("countries.json", outDir), JSON.stringify(countries, null, 2));
fs.writeFileSync(new URL("regions.json", outDir), JSON.stringify(outRegions, null, 2));
fs.writeFileSync(new URL("plans.json", outDir), JSON.stringify(outPlans, null, 2));
fs.writeFileSync(new URL("retired-plans.json", outDir), JSON.stringify(retiredPlans, null, 2));

console.log("Countries:", countries.length);
console.log("Countries with no plans (fromPrice null):", countries.filter((c) => c.fromPrice === null).length);
console.log("Regions:", outRegions.length, outRegions.map((r) => `${r.slug}(${r.countryCount})`).join(", "));
console.log("Plans written:", outPlans.length);
console.log("Price guard kept the old retail price on", priceGuardKept.length, "plans:", priceGuardKept);
console.log("Plans retired (Closed in the grid, not for sale, kept for existing orders):", retiredPlans.length, retiredPlans.map((p) => p.id));
console.log("Plans hidden (beaten on every point by a plan of the same product):", hiddenDominated.length, hiddenDominated);
console.log("Plans excluded (recurring bundle):", excludedRecurring.length);
console.log("Plans skipped (null price):", skippedNullPrice.length, skippedNullPrice);
console.log("Plans skipped (not in Transatel's live catalog):", skippedNotInCatalog.length, skippedNotInCatalog);
console.log(
  "Scope breakdown:",
  outPlans.reduce((acc, p) => ((acc[p.scope] = (acc[p.scope] || 0) + 1), acc), {}),
);
console.log("Badges:", outPlans.reduce((acc, p) => (p.badge && (acc[p.badge] = (acc[p.badge] || 0) + 1), acc), {}));
