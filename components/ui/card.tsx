import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Lifts slightly with a soft shadow on hover. */
  interactive?: boolean;
  tone?: "white" | "cream";
  padding?: "none" | "sm" | "md" | "lg";
}

const paddings = { none: "", sm: "p-4", md: "p-5 sm:p-6", lg: "p-6 sm:p-8" };

export function Card({ interactive, tone = "white", padding = "md", className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-card border border-line shadow-card",
        tone === "white" ? "bg-canvas" : "bg-cream",
        paddings[padding],
        interactive &&
          "transition-[transform,box-shadow,border-color] duration-300 ease-soft hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift",
        className
      )}
      {...props}
    />
  );
}
