"use client";

import { cn } from "@/lib/cn";

interface TabsProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  items: Array<{ value: T; label: string; count?: number }>;
  className?: string;
  size?: "sm" | "md";
  label?: string;
}

/** Segmented control used for tabs and two-way toggles. */
export function Tabs<T extends string>({ value, onChange, items, className, size = "md", label }: TabsProps<T>) {
  return (
    <div role="tablist" aria-label={label} className={cn("inline-flex gap-1 rounded-full border border-line bg-cream p-1", className)}>
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1.5 rounded-full font-semibold whitespace-nowrap cursor-pointer",
              "transition-[background-color,color,box-shadow] duration-200 ease-soft",
              size === "sm" ? "h-8 px-3 text-xs" : "h-9 px-4 text-[13px]",
              active ? "bg-canvas text-ink shadow-card ring-1 ring-line" : "text-muted hover:text-ink"
            )}
          >
            {item.label}
            {item.count !== undefined && (
              <span className={cn("rounded-full px-1.5 text-[11px]", active ? "bg-coral-soft text-coral-ink" : "bg-cream-deep")}>{item.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
