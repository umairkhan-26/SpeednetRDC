import { clsx } from "clsx";

/**
 * The four ascending bars from the SpeedNetRDC logo, used as a graphic motif
 * (section labels, status badges, step levels). Not the logo itself.
 * `level` lights that many bars; `animate` makes them fill in one by one.
 */
export default function SignalBars({
  level = 4,
  animate = false,
  className,
  barClassName = "bg-orange",
  offClassName = "bg-current opacity-20",
}: {
  level?: number;
  animate?: boolean;
  className?: string;
  barClassName?: string;
  offClassName?: string;
}) {
  return (
    <span aria-hidden className={clsx("inline-flex h-4 items-end gap-[3px]", className)}>
      {[0.4, 0.6, 0.8, 1].map((h, i) => (
        <span
          key={i}
          style={{ height: `${h * 100}%`, animationDelay: animate ? `${i * 160}ms` : undefined }}
          className={clsx(
            "w-[22%] rounded-[2px]",
            i < level ? barClassName : offClassName,
            animate && i < level && "motion-safe:animate-signal",
          )}
        />
      ))}
    </span>
  );
}
