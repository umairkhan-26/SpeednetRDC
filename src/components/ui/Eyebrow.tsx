import { clsx } from "clsx";
import SignalBars from "./SignalBars";

/** Small section label: the signal-bars mark and a short sentence-case word. */
export default function Eyebrow({ children, className, tone = "dark" }: { children: React.ReactNode; className?: string; tone?: "dark" | "light" }) {
  return (
    <p className={clsx("inline-flex items-center gap-2 text-sm font-medium", tone === "dark" ? "text-ink/60" : "text-white/70", className)}>
      <SignalBars className="h-3 w-3.5" />
      {children}
    </p>
  );
}
