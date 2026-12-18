import "server-only";
import { KaasError } from "../../core/errors";
import type { PaymentProvider } from "../../core/ports";
import type { PayoutResult } from "../../core/types";
import { getStripe } from "../../lib/stripe";

/**
 * Pays the NGO with a Stripe Connect transfer from the platform balance.
 * The NGO needs `payoutAccounts.stripe_connect = "acct_..."`.
 *
 * Not exercised against Stripe in this repo's checks (needs live test keys).
 */
export class StripeConnectProvider implements PaymentProvider {
  readonly id = "stripe_connect";

  async payout(input: Parameters<PaymentProvider["payout"]>[0]): Promise<PayoutResult> {
    const destination = input.ngo.payoutAccounts[this.id];
    if (!destination) throw new KaasError("NO_PAYOUT_ACCOUNT", 422, `NGO ${input.ngo.name} has no Stripe Connect account.`);

    const transfer = await getStripe().transfers.create(
      {
        amount: input.amount.amount,
        currency: input.amount.currency,
        destination,
        description: input.description,
        transfer_group: input.metadata.bookingId,
        metadata: input.metadata
      },
      { idempotencyKey: input.idempotencyKey }
    );
    return { id: transfer.id, status: "paid", amount: input.amount, destination };
  }
}
