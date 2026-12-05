import zones from "@/data/timezone-countries.json";

/**
 * The country a device's time zone belongs to, or null. Approximate, and
 * all that is kept: no location permission, no IP lookup, no city.
 */
export function countryOfTimeZone(timeZone: unknown): string | null {
  if (typeof timeZone !== "string" || !Object.hasOwn(zones, timeZone)) return null;
  return (zones as Record<string, string>)[timeZone];
}
