import { BadgeCheck, Star } from "lucide-react";
import { cn } from "@/lib/cn";

export function Rating({ rating, reviews, className }: { rating?: number; reviews?: number; className?: string }) {
  if (!rating) return null;
  return (
    <span className={cn("inline-flex items-center gap-1 text-[13px] font-semibold text-ink", className)}>
      <Star className="size-3.5 fill-[#f5a524] text-[#f5a524]" aria-hidden />
      {rating.toFixed(rating % 1 === 0 ? 1 : 2).replace(/0$/, "")}
      {reviews !== undefined && <span className="font-medium text-muted">({reviews})</span>}
    </span>
  );
}

export function Progress({ value, max, className }: { value: number; max: number; className?: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      className={cn("h-2 w-full overflow-hidden rounded-full bg-cream-deep", className)}
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full rounded-full bg-coral transition-[width] duration-700 ease-soft" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Verified({ className }: { className?: string }) {
  return <BadgeCheck className={cn("size-4 shrink-0 fill-sky-ink text-white", className)} aria-label="Verified" />;
}

/** Emoji logo inside a soft tinted square. */
export function CauseLogo({ logo, size = "md", className }: { logo?: string; size?: "sm" | "md" | "lg"; className?: string }) {
  const s = { sm: "size-9 text-lg rounded-[10px]", md: "size-12 text-2xl rounded-control", lg: "size-16 text-3xl rounded-card" }[size];
  return (
    <span className={cn("inline-flex shrink-0 items-center justify-center border border-line bg-cream", s, className)} aria-hidden>
      {logo || "🏢"}
    </span>
  );
}
