import { clsx } from "clsx";

/** A small SIM chip: orange plate with the contact pads, drawn in SVG. */
export default function SimChip({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 40 40" className={clsx("shrink-0", className)}>
      <defs>
        <linearGradient id="simchip-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F48406" />
          <stop offset="1" stopColor="#F06104" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="9" fill="url(#simchip-g)" />
      <g fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="1.6" strokeLinecap="round">
        <rect x="8" y="8" width="24" height="24" rx="4" />
        <path d="M8 16h8M8 24h8M24 16h8M24 24h8M20 8v8M20 24v8" />
      </g>
      <rect x="16" y="16" width="8" height="8" rx="2" fill="#fff" />
    </svg>
  );
}
