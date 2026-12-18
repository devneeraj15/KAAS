/**
 * Platform-agnostic domain types. Nothing in core/ may import from a host
 * adapter, a payment provider or any framework (React, Next, Node built-ins),
 * so the same code runs in the browser demo and on the server.
 */

/** Amount in the currency's smallest unit (paise, cents). `currency` is lowercase ISO 4217. */
export interface Money {
  amount: number;
  currency: string;
}

/** The person giving the call. Chooses the NGO. */
export interface Expert {
  /** Id on the host platform. */
  id: string;
  name: string;
  email?: string;
  /** Public profile slug on the host, if any. */
  handle?: string;
  /** The verified NGO this expert pledged to. Optional: KAAS can also hold the pledge itself. */
  ngoId?: string;
}

/** The person who booked and paid for the call. */
export interface Attendee {
  id?: string;
  name?: string;
  email: string;
}

/** One scheduled 1:1 session on the host platform. */
export interface Booking {
  /** Id on the host platform. */
  id: string;
  title?: string;
  /** Session start, ISO 8601 with offset (UTC recommended). */
  startsAt: string;
  durationMins: number;
  expert: Expert;
  attendee: Attendee;
  /** Call link when the host already created one. If absent, KAAS creates it. */
  meetingUrl?: string;
}

/** The payment the host collected for the booking. */
export interface PaymentEvent {
  /** Unique per payment on the host; used as the idempotency key. */
  id: string;
  amount: Money;
}

/** Everything KAAS needs from a host platform, in one normalised shape. */
export interface HostEvent {
  /** Host platform id, e.g. "mentorcruise". Namespaces all ids. */
  platform: string;
  /** Host's own event id (for logs). */
  eventId?: string;
  occurredAt: string;
  booking: Booking;
  payment: PaymentEvent;
}

export interface Ngo {
  id: string;
  name: string;
  /** Only verified NGOs can receive funds. The NgoSource decides what "verified" means. */
  verified: boolean;
  /** Payout destination ids keyed by payment provider id, e.g. { stripe_connect: "acct_123" }. */
  payoutAccounts: Record<string, string>;
  description?: string;
  category?: string;
  city?: string;
  logo?: string;
  /** Registration ids (80G, 12A, EIN ...), shown to partners for audit. */
  registrations?: Record<string, string>;
}

export interface MeetingInfo {
  id: string;
  /** Link for the attendee. */
  joinUrl: string;
  /** Link for the expert (host controls). */
  hostUrl?: string;
}

export interface PayoutResult {
  /** Provider's transfer id. */
  id: string;
  status: "paid" | "pending";
  amount: Money;
  /** Which NGO account received it. */
  destination: string;
}

/** What each side of the call gets to share. */
export interface ImpactCard {
  headline: string;
  /** Plain-text post ready to paste into social apps. */
  shareText: string;
  expertName: string;
  /** First name only: attendees' full names are never put on a public card. */
  attendeeFirstName?: string;
  ngoName: string;
  ngoLogo?: string;
  amount: Money;
  sessionDate: string;
}

export type ImpactStatus = "complete" | "meeting_failed";

export interface ImpactRecord {
  id: string;
  platform: string;
  bookingId: string;
  paymentId: string;
  status: ImpactStatus;
  expertId: string;
  ngoId: string;
  startsAt: string;
  durationMins: number;
  payout: PayoutResult;
  meeting: MeetingInfo | null;
  cards: { expert: ImpactCard; attendee: ImpactCard };
  createdAt: string;
  /** Present when status is not "complete". */
  error?: string;
}
