import type { Money } from "./types";

const ZERO_DECIMAL = new Set(["jpy", "krw", "vnd"]);

/** "₹1,499" / "$50.00". Pure Intl so it runs anywhere. */
export function formatMoney(money: Money): string {
  const code = money.currency.toUpperCase();
  const major = ZERO_DECIMAL.has(money.currency) ? money.amount : money.amount / 100;
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency: code,
      maximumFractionDigits: major % 1 === 0 ? 0 : 2
    }).format(major);
  } catch {
    return `${major} ${code}`;
  }
}
