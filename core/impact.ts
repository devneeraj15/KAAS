import { KaasError } from "./errors";
import { formatMoney } from "./format";
import type { ImpactStore, MeetingProvider, NgoSource, PaymentProvider } from "./ports";
import type { HostEvent, ImpactCard, ImpactRecord, MeetingInfo, Ngo, PayoutResult } from "./types";

export interface Deps {
  ngos: NgoSource;
  payments: PaymentProvider;
  meetings: MeetingProvider;
  store: ImpactStore;
  /** Share of the session fee that goes to the NGO, 1 to 100. Default 100. */
  payoutPercent?: number;
  now?: () => Date;
}

/** Unguessable public id: it is the only thing protecting a public card URL. */
function newImpactId(): string {
  return `imp_${globalThis.crypto.randomUUID().replace(/-/g, "")}`;
}

/**
 * The one entry point every integration (REST, webhook, widget, demo) ends up in.
 *
 * 1. Idempotent: the same payment id never pays an NGO twice.
 * 2. The expert's NGO must exist and be verified, or nothing moves.
 * 3. Money moves first; a failed call link is recorded and retried on the next delivery.
 */
export function handleHostEvent(event: HostEvent, deps: Deps): Promise<ImpactRecord> {
  // Two simultaneous deliveries of the same payment share one run (single process).
  // Across processes, safety comes from the provider's idempotency key and the store.
  const key = `${event.platform}:${event.payment.id}`;
  const running = inflight.get(key);
  if (running) return running;
  const run = processEvent(event, deps).finally(() => inflight.delete(key));
  inflight.set(key, run);
  return run;
}

const inflight = new Map<string, Promise<ImpactRecord>>();

async function processEvent(event: HostEvent, deps: Deps): Promise<ImpactRecord> {
  const { store } = deps;
  const existing = await store.getByPayment(event.platform, event.payment.id);
  if (existing?.status === "complete") return existing;

  const ngo = await resolveNgo(event, deps);
  const percent = clampPercent(deps.payoutPercent ?? 100);
  const payoutAmount = { amount: Math.floor((event.payment.amount.amount * percent) / 100), currency: event.payment.amount.currency };
  const { booking } = event;

  // Money first. Idempotent on the key, so a retried webhook cannot pay twice.
  const payout: PayoutResult =
    existing?.payout ??
    (await deps.payments.payout({
      idempotencyKey: `kaas:${event.platform}:${event.payment.id}`,
      amount: payoutAmount,
      ngo,
      description: `KAAS session fee for booking ${booking.id} on ${event.platform}`,
      metadata: { platform: event.platform, bookingId: booking.id, paymentId: event.payment.id, ngoId: ngo.id }
    }));

  let meeting: MeetingInfo | null = existing?.meeting ?? null;
  let error: string | undefined;
  if (!meeting) {
    if (booking.meetingUrl) {
      meeting = { id: `host:${booking.id}`, joinUrl: booking.meetingUrl };
    } else {
      try {
        meeting = await deps.meetings.create({
          title: booking.title ?? `Session with ${booking.expert.name}`,
          startsAt: new Date(booking.startsAt),
          durationMins: booking.durationMins,
          agenda: `1:1 session supporting ${ngo.name}`
        });
      } catch (e) {
        error = `Call link could not be created: ${(e as Error).message}`;
      }
    }
  }

  const now = (deps.now?.() ?? new Date()).toISOString();
  const record: ImpactRecord = {
    id: existing?.id ?? newImpactId(),
    platform: event.platform,
    bookingId: booking.id,
    paymentId: event.payment.id,
    status: meeting ? "complete" : "meeting_failed",
    expertId: booking.expert.id,
    ngoId: ngo.id,
    startsAt: booking.startsAt,
    durationMins: booking.durationMins,
    payout,
    meeting,
    cards: buildCards(event, ngo, payoutAmount),
    createdAt: existing?.createdAt ?? now,
    ...(error ? { error } : {})
  };
  await store.put(record);

  // A missing call link is surfaced as an error so the host retries delivery; the retry only redoes the link.
  if (!meeting) throw new KaasError("MEETING_FAILED", 502, `${error} (payout already made, safe to retry)`);
  return record;
}

async function resolveNgo(event: HostEvent, deps: Deps): Promise<Ngo> {
  const { expert } = event.booking;
  const ngoId = expert.ngoId ?? (await deps.store.getPledge(event.platform, expert.id));
  if (!ngoId) throw new KaasError("NO_NGO_PLEDGE", 422, `Expert ${expert.id} has not picked an NGO.`);
  const ngo = await deps.ngos.get(ngoId);
  if (!ngo) throw new KaasError("NGO_NOT_FOUND", 422, `NGO ${ngoId} is not in the NGO source.`);
  if (!ngo.verified) throw new KaasError("NGO_NOT_VERIFIED", 422, `NGO ${ngo.name} is not verified.`);
  if (!Object.keys(ngo.payoutAccounts).length) throw new KaasError("NO_PAYOUT_ACCOUNT", 422, `NGO ${ngo.name} has no payout account.`);
  return ngo;
}

const clampPercent = (p: number) => Math.min(100, Math.max(1, Math.round(p)));

function buildCards(event: HostEvent, ngo: Ngo, amount: { amount: number; currency: string }): { expert: ImpactCard; attendee: ImpactCard } {
  const { booking } = event;
  const money = formatMoney(amount);
  const date = booking.startsAt.slice(0, 10);
  const base = {
    expertName: booking.expert.name,
    ngoName: ngo.name,
    ngoLogo: ngo.logo,
    amount,
    sessionDate: date
  };
  return {
    expert: {
      ...base,
      headline: `${money} from my session went to ${ngo.name}`,
      shareText: `My 1:1 session just raised ${money} for ${ngo.name}. Every call I take now funds a cause I care about. #KarmaAsAService`
    },
    attendee: {
      ...base,
      headline: `My session with ${booking.expert.name} funded ${ngo.name}`,
      shareText: `I just booked a 1:1 with ${booking.expert.name}, and ${money} of it goes to ${ngo.name}. Learning and impact in one call. #KarmaAsAService`
    }
  };
}
