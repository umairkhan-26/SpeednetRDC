import { Star } from "lucide-react";

/** Five stars, filled up to `rating` (rounded). `label` is what screen readers hear. */
export default function Stars({ rating, label, className = "size-4" }: { rating: number; label: string; className?: string }) {
  const filled = Math.round(rating);
  return (
    <span role="img" aria-label={label} className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} aria-hidden className={`${className} ${n <= filled ? "fill-amber-400 text-amber-400" : "fill-transparent text-ink/25"}`} />
      ))}
    </span>
  );
}
