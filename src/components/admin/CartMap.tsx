import map from "@/data/world-map.json";

const points = map.points as unknown as Record<string, [number, number]>;

/** World map with a dot per country, its area following the number of cart additions. Drawn on the server. */
export default function CartMap({ places, label }: { places: { code: string | null; name: string; adds: number }[]; label: string }) {
  const most = Math.max(1, ...places.map((p) => p.adds));
  return (
    <div className="self-start rounded-2xl border border-line bg-white p-3">
      <svg viewBox="0 0 1000 395" role="img" aria-label={label} className="h-auto w-full">
        <path d={map.land} className="fill-ink/10 stroke-white" strokeWidth={0.7} />
        {/* Biggest first, so small dots stay on top. */}
        {places.map((p) => {
          const point = p.code ? points[p.code] : undefined;
          if (!point) return null;
          return (
            <circle key={p.code} cx={point[0]} cy={point[1]} r={4 + 12 * Math.sqrt(p.adds / most)} className="fill-orange/75 stroke-white" strokeWidth={1.5}>
              <title>{`${p.name}: ${p.adds}`}</title>
            </circle>
          );
        })}
      </svg>
    </div>
  );
}
