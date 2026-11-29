import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface StatProps {
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  /** Tint classes for the icon chip, e.g. "bg-mint text-mint-ink". */
  iconTone?: string;
  className?: string;
}

export function Stat({ label, value, hint, icon, iconTone = "bg-cream-deep text-ink", className }: StatProps) {
  return (
    <div className={cn("rounded-card border border-line bg-canvas p-4 sm:p-5", className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-medium text-muted">{label}</p>
        {icon && <span className={cn("inline-flex size-8 items-center justify-center rounded-full", iconTone)}>{icon}</span>}
      </div>
      <p className="mt-2 text-2xl font-bold tracking-heading text-ink sm:text-[28px]">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
