import { KaasError } from "../../core/errors";
import type { HostEvent } from "../../core/types";

/**
 * Validates the documented `booking.paid` JSON (docs/webhook.md) and turns it
 * into a HostEvent. Pure and browser-safe: the demo page runs this same code.
 */
export function parseBookingPaid(payload: unknown): HostEvent {
  const p = obj(payload, "body");
  if (p.event !== "booking.paid") throw bad(`Unsupported event "${String(p.event)}". Only "booking.paid" is accepted.`);
  const platform = str(p.platform, "platform");
  if (!/^[a-z0-9-]{2,40}$/.test(platform)) throw bad("platform must be 2-40 chars of a-z, 0-9, dash.");

  const b = obj(p.booking, "booking");
  const expert = obj(b.expert, "booking.expert");
  const attendee = obj(b.attendee, "booking.attendee");
  const pay = obj(p.payment, "payment");

  const startsAt = str(b.startsAt, "booking.startsAt");
  if (Number.isNaN(Date.parse(startsAt))) throw bad("booking.startsAt must be an ISO 8601 date-time.");
  const amount = pay.amount;
  if (typeof amount !== "number" || !Number.isInteger(amount) || amount <= 0) throw bad("payment.amount must be a positive integer in minor units.");
  const currency = str(pay.currency, "payment.currency").toLowerCase();
  if (!/^[a-z]{3}$/.test(currency)) throw bad("payment.currency must be a 3-letter ISO code.");
  const email = str(attendee.email, "booking.attendee.email");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw bad("booking.attendee.email is not a valid email.");

  return {
    platform,
    eventId: opt(p.id),
    occurredAt: opt(p.occurredAt) ?? new Date().toISOString(),
    booking: {
      id: str(b.id, "booking.id"),
      title: opt(b.title),
      startsAt,
      durationMins: num(b.durationMins, "booking.durationMins"),
      meetingUrl: opt(b.meetingUrl),
      expert: { id: str(expert.id, "booking.expert.id"), name: str(expert.name, "booking.expert.name"), email: opt(expert.email), handle: opt(expert.handle), ngoId: opt(expert.ngoId) },
      attendee: { id: opt(attendee.id), name: opt(attendee.name), email }
    },
    payment: { id: str(pay.id, "payment.id"), amount: { amount, currency } }
  };
  }

const bad = (m: string) => new KaasError("INVALID_PAYLOAD", 400, m);
function obj(v: unknown, name: string): Record<string, unknown> {
  if (!v || typeof v !== "object" || Array.isArray(v)) throw bad(`${name} must be an object.`);
  return v as Record<string, unknown>;
}
function str(v: unknown, name: string): string {
  if (typeof v !== "string" || !v.trim()) throw bad(`${name} is required.`);
  return v.trim();
}
function opt(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}
function num(v: unknown, name: string): number {
  if (typeof v !== "number" || !Number.isFinite(v) || v <= 0 || v > 24 * 60) throw bad(`${name} must be a number of minutes between 1 and 1440.`);
  return v;
}
