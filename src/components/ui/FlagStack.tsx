import Flag from "./Flag";

/**
 * Well-known countries each regional plan covers, checked against the plan data
 * (every flag shown here is in that region's countriesIncluded).
 */
export const REGION_FLAGS: Record<string, string[]> = {
  europe: ["FR", "ES", "DE"],
  asia: ["JP", "TH", "KR"],
  africa: ["MA", "ZA", "KE"],
  "middle-east": ["AE", "SA", "QA"],
  caribbean: ["DO", "JM", "BS"],
  "latin-america": ["BR", "MX", "AR"],
  oceania: ["AU", "NZ", "FJ"],
  "north-america": ["US", "CA"],
  americas: ["US", "BR", "MX"],
  global: ["US", "FR", "JP"],
};

/** Overlapping round flags: a region or the world at a glance. */
export default function FlagStack({ isos, size = "md", ring = "ring-panel" }: { isos: string[]; size?: "md" | "lg"; ring?: string }) {
  const box = size === "lg" ? "size-11" : "size-9";
  const flag = size === "lg" ? "h-11 w-16" : "h-9 w-14";
  return (
    <span className="flex shrink-0 -space-x-3 rtl:space-x-reverse">
      {isos.slice(0, 3).map((iso, i) => (
        <span key={iso} className={`flex ${box} items-center justify-center overflow-hidden rounded-full ring-2 ${ring}`} style={{ zIndex: 3 - i }}>
          <Flag iso={iso} className={`${flag} max-w-none`} />
        </span>
      ))}
    </span>
  );
}
