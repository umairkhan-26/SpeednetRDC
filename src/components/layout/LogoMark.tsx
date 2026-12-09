import { clsx } from "clsx";

/**
 * The SpeedNetRDC bar-chart mark: a white rounded-square card with four
 * ascending orange signal/growth bars. Sizeable via className (e.g. "size-9"
 * in the header, "size-24" for a large standalone lockup).
 */
const BARS = [
  { x: 2, y: 22, h: 10 },
  { x: 11, y: 15, h: 17 },
  { x: 20, y: 9, h: 23 },
  { x: 29, y: 4, h: 28 },
];

export default function LogoMark({ className, animate = false }: { className?: string; animate?: boolean }) {
  return (
    <span
      className={clsx(
        "flex shrink-0 items-center justify-center rounded-[22%] bg-white shadow-sm ring-1 ring-black/5",
        className,
      )}
    >
      <svg viewBox="0 0 36 36" className="h-[64%] w-[64%]" xmlns="http://www.w3.org/2000/svg">
        {BARS.map((b, i) => (
          <rect
            key={b.x}
            x={b.x}
            y={b.y}
            width="6"
            height={b.h}
            rx="1.6"
            fill="#F06104"
            // Same signal pulse as the bars across the site, one bar after another.
            className={animate ? "motion-safe:animate-signal" : undefined}
            style={animate ? { animationDelay: `${i * 160}ms` } : undefined}
          />
        ))}
      </svg>
    </span>
  );
}
