/** Format an amount stored in the smallest currency unit (paise / cents). */
export function formatMoney(minor: number, currency = "inr", opts: { compact?: boolean } = {}): string {
  const code = (currency || "inr").toUpperCase();
  const locale = code === "INR" ? "en-IN" : "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: code,
    maximumFractionDigits: opts.compact ? 1 : 0,
    notation: opts.compact ? "compact" : "standard"
  }).format(minor / 100);
}

export function formatNumber(n: number, opts: { compact?: boolean } = {}): string {
  return new Intl.NumberFormat("en-IN", {
    notation: opts.compact ? "compact" : "standard",
    maximumFractionDigits: 1
  }).format(n);
}

export function formatSessionDate(d: Date): string {
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

export function formatSessionTime(d: Date): string {
  return d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true });
}

export function initials(name?: string | null): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}
