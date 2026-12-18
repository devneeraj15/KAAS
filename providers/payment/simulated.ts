import type { PaymentProvider } from "../../core/ports";
import type { PayoutResult } from "../../core/types";

/** Pretends to pay. Used by the demo and tests; honours idempotency like a real provider. */
export class SimulatedPaymentProvider implements PaymentProvider {
  readonly id = "simulated";
  private done = new Map<string, PayoutResult>();

  async payout(input: Parameters<PaymentProvider["payout"]>[0]): Promise<PayoutResult> {
    const prior = this.done.get(input.idempotencyKey);
    if (prior) return prior;
    const result: PayoutResult = {
      id: `sim_tr_${input.idempotencyKey.replace(/[^A-Za-z0-9]/g, "").slice(-16)}`,
      status: "paid",
      amount: input.amount,
      destination: input.ngo.payoutAccounts[this.id] ?? Object.values(input.ngo.payoutAccounts)[0] ?? input.ngo.id
    };
    this.done.set(input.idempotencyKey, result);
    return result;
  }
}
