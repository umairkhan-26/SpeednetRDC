import { clsx } from "clsx";
import type { ReactNode } from "react";
import Eyebrow from "./Eyebrow";

/** Section title in the site style: signal-bars label, then a large light heading. */
export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  light = false,
  action,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: string;
  align?: "left" | "center";
  light?: boolean;
  action?: ReactNode;
}) {
  return (
    <div
      className={clsx(
        "flex flex-col gap-3",
        align === "center" ? "items-center text-center" : "sm:flex-row sm:items-end sm:justify-between",
      )}
    >
      <div className={clsx(align === "center" && "flex max-w-2xl flex-col items-center")}>
        {eyebrow && (
          <Eyebrow tone={light ? "light" : "dark"} className="mb-3">
            {eyebrow}
          </Eyebrow>
        )}
        <h2 className={clsx("text-3xl font-light tracking-tight sm:text-5xl", light ? "text-white" : "text-ink")}>{title}</h2>
        {subtitle && <p className={clsx("mt-3 text-base", light ? "text-white/70" : "text-ink/65")}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
