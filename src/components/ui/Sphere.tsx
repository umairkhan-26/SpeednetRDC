import { clsx } from "clsx";

/** A glossy orange globe drawn in CSS: gradient ball, faint meridians, soft glow. */
export default function Sphere({ className }: { className?: string }) {
  return (
    <div aria-hidden className={clsx("rounded-full shadow-[0_30px_80px_-20px_rgba(240,97,4,0.55)]", className)}>
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_32%_28%,#fff7ef_0%,#ffc58f_22%,#f48406_55%,#c94a00_100%)]" />
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full text-white/35">
        <g fill="none" stroke="currentColor" strokeWidth="0.6">
          <ellipse cx="50" cy="50" rx="49" ry="49" />
          <ellipse cx="50" cy="50" rx="22" ry="49" />
          <ellipse cx="50" cy="50" rx="40" ry="49" />
          <path d="M1 50h98M6 30h88M6 70h88M18 14h64M18 86h64" />
        </g>
      </svg>
      <div className="absolute start-[18%] top-[12%] h-[22%] w-[34%] rounded-full bg-white/50 blur-md" />
    </div>
  );
}
