// Builds the data behind the admin cart map. Run only when updating it:
//   node scripts/generate-cart-map.mjs <ne_110m_admin_0_countries.geojson>
// Outlines: Natural Earth (public domain), github.com/nvkelso/natural-earth-vector.
// Time zones: the Node that runs this script.
import fs from "node:fs";

const geo = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));

// Flat map, 1000 wide: longitude -180..180, latitude 84 down to -58 (no Antarctica).
const x = (lon) => Math.round(((lon + 180) / 360) * 10000) / 10;
const y = (lat) => Math.round(((84 - lat) / 360) * 10000) / 10;

let land = "";
const points = {};
for (const { properties: p, geometry: g } of geo.features) {
  if (p.ADMIN === "Antarctica") continue;
  for (const polygon of g.type === "Polygon" ? [g.coordinates] : g.coordinates) {
    for (const ring of polygon) land += `M${ring.map(([lon, lat]) => `${x(lon)} ${y(lat)}`).join("L")}Z`;
  }
  const code = /^[A-Z]{2}$/.test(p.ISO_A2_EH) ? p.ISO_A2_EH : null;
  if (code) points[code] = [x(p.LABEL_X), y(p.LABEL_Y)];
}

// Places too small for the world outlines (longitude, latitude).
const SMALL = {
  AD: [1.6, 42.5], AG: [-61.8, 17.1], AI: [-63.1, 18.2], AW: [-70, 12.5], BB: [-59.5, 13.2], BH: [50.55, 26.05], BL: [-62.8, 17.9], BM: [-64.75, 32.3],
  BQ: [-68.3, 12.2], CV: [-23.6, 15.1], CW: [-69, 12.2], DM: [-61.35, 15.4], GD: [-61.7, 12.1], GF: [-53.2, 4], GI: [-5.35, 36.14], GP: [-61.55, 16.2],
  GU: [144.8, 13.45], HK: [114.15, 22.3], KM: [43.35, -11.65], KN: [-62.75, 17.3], KY: [-81.25, 19.3], LC: [-60.98, 13.9], LI: [9.55, 47.15],
  MC: [7.42, 43.73], MF: [-63.05, 18.07], MO: [113.55, 22.2], MQ: [-61, 14.65], MS: [-62.2, 16.74], MT: [14.4, 35.9], MU: [57.55, -20.25],
  MV: [73.5, 4.2], PF: [-149.4, -17.7], RE: [55.5, -21.1], SC: [55.5, -4.65], SG: [103.82, 1.35], SM: [12.45, 43.94], ST: [6.7, 0.35],
  SX: [-63.05, 18.04], TC: [-71.8, 21.75], VC: [-61.2, 13.25], VG: [-64.6, 18.42], VI: [-64.8, 18.34], YT: [45.15, -12.8],
};
for (const [code, [lon, lat]] of Object.entries(SMALL)) points[code] ??= [x(lon), y(lat)];

const zones = {};
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
for (const a of letters) {
  for (const b of letters) {
    const code = a + b;
    // Skips retired codes (BU is now MM, and so on).
    if (Intl.getCanonicalLocales(`und-${code}`)[0] !== `und-${code}`) continue;
    const locale = new Intl.Locale(`und-${code}`);
    for (const zone of locale.getTimeZones?.() ?? locale.timeZones ?? []) zones[zone] ??= code;
  }
}
// Browsers report either the old or the new name of these.
for (const [one, other] of [
  ["Asia/Calcutta", "Asia/Kolkata"], ["Asia/Saigon", "Asia/Ho_Chi_Minh"], ["Asia/Katmandu", "Asia/Kathmandu"], ["Asia/Rangoon", "Asia/Yangon"],
  ["Europe/Kiev", "Europe/Kyiv"], ["America/Buenos_Aires", "America/Argentina/Buenos_Aires"], ["America/Godthab", "America/Nuuk"],
  ["Atlantic/Faeroe", "Atlantic/Faroe"], ["Africa/Asmera", "Africa/Asmara"],
]) {
  const code = zones[one] ?? zones[other];
  if (code) zones[one] = zones[other] = code;
}

fs.writeFileSync("src/data/world-map.json", `${JSON.stringify({ land, points })}\n`);
fs.writeFileSync("src/data/timezone-countries.json", `${JSON.stringify(zones)}\n`);
console.log(`${Object.keys(points).length} country points, ${Object.keys(zones).length} time zones`);
