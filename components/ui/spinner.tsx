import { cn } from "@/lib/cn";

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn("inline-block size-6 animate-spin rounded-full border-2 border-line-strong border-t-coral", className)}
      aria-label="Loading"
      role="status"
    />
  );
}

/** Full-area loader used while client data hydrates. */
export function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Spinner />
    </div>
  );
}
