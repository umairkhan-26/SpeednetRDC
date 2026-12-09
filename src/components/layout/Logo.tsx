import Link from "next/link";
import { clsx } from "clsx";
import LogoMark from "./LogoMark";

export default function Logo({
  theme = "light",
  href = "/",
  animate = false,
}: {
  theme?: "light" | "dark";
  href?: string;
  animate?: boolean;
}) {
  return (
    <Link href={href} className="flex items-center gap-2.5">
      <LogoMark className="size-9" animate={animate} />
      <span
        className={clsx(
          "text-lg font-extrabold tracking-tight",
          theme === "dark" ? "text-white" : "text-ink",
        )}
      >
        SpeedNet<span className="text-orange">RDC</span>
      </span>
    </Link>
  );
}
