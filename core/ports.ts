import type { HostEvent, ImpactRecord, MeetingInfo, Money, Ngo, PayoutResult } from "./types";

/**
 * A host platform (MentorCruise, Clarity, Preplaced, a custom marketplace...).
 * Implement this once per platform; core logic never sees raw host payloads.
 */
export interface HostAdapter {
  /** Stable id, used as the `platform` namespace on every record. */
  readonly id: string;
  /**
   * Check the request really came from the host (HMAC, shared token...).
   * Throw `KaasError("UNAUTHORIZED", 401)` on failure.
   */
  verify(request: { headers: Record<string, string | undefined>; rawBody: string }): void | Promise<void>;
  /** Translate the host's payload into a HostEvent. Throw `KaasError("INVALID_PAYLOAD", 400)` if malformed. */
  parse(payload: unknown): HostEvent;
}

/** Moves money to the NGO. Swap Stripe Connect, Razorpay Route, a bank-transfer ledger... */
export interface PaymentProvider {
  readonly id: string;
  /**
   * Send `amount` to the NGO's account. MUST be idempotent on `idempotencyKey`:
   * calling twice with the same key returns the first result and never pays twice.
   */
  payout(input: {
    idempotencyKey: string;
    amount: Money;
    ngo: Ngo;
    /** Human reference shown in the provider dashboard. */
    description: string;
    metadata: Record<string, string>;
  }): Promise<PayoutResult>;
}

/** Where verified NGOs come from: a curated list now, a giving platform's API later. */
export interface NgoSource {
  readonly id: string;
  list(): Promise<Ngo[]>;
  get(id: string): Promise<Ngo | null>;
}

/** Creates the call link. Swap Zoom, Google Meet, Jitsi... */
export interface MeetingProvider {
  readonly id: string;
  create(input: { title: string; startsAt: Date; durationMins: number; agenda?: string }): Promise<MeetingInfo>;
}

/** Persistence for impact records and expert pledges. Swap memory, JSON file, SQL... */
export interface ImpactStore {
  getByPayment(platform: string, paymentId: string): Promise<ImpactRecord | null>;
  getById(id: string): Promise<ImpactRecord | null>;
  put(record: ImpactRecord): Promise<void>;
  list(filter?: { platform?: string; expertId?: string }): Promise<ImpactRecord[]>;
  getPledge(platform: string, expertId: string): Promise<string | null>;
  setPledge(platform: string, expertId: string, ngoId: string): Promise<void>;
}
