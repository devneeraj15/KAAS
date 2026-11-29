import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "ink" | "coral" | "peach" | "mint" | "lavender" | "butter" | "sky";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-cream-deep text-ink-soft",
  ink: "bg-ink text-white",
  coral: "bg-coral text-white",
  peach: "bg-peach text-peach-ink",
  mint: "bg-mint text-mint-ink",
  lavender: "bg-lavender text-lavender-ink",
  butter: "bg-butter text-butter-ink",
  sky: "bg-sky text-sky-ink"
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  size?: "xs" | "sm";
  dot?: boolean;
}

export function Badge({ tone = "neutral", size = "sm", dot, className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-semibold whitespace-nowrap",
        size === "xs" ? "px-2 py-0.5 text-[10px] uppercase tracking-wide" : "px-2.5 py-1 text-xs",
        tones[tone],
        className
      )}
      {...props}
    >
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}

/** Rotate through the soft tints by a stable key (e.g. a category name). */
const TINTS: BadgeTone[] = ["peach", "mint", "lavender", "butter", "sky"];
export function tintFor(key: string): BadgeTone {
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return TINTS[h % TINTS.length];
}
