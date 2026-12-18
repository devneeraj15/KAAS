import assert from "node:assert/strict";
import { test } from "node:test";
import { GenericWebhookAdapter, signWebhook } from "../adapters";
import { fromCreatorServiceBooking } from "../adapters/topmate";
import { KaasError, MemoryImpactStore, handleHostEvent, type Deps, type MeetingProvider, type Ngo, type PaymentProvider } from "../core";
import { ManualNgoSource } from "../providers/ngo/manual-list";
import { MockMeetingProvider } from "../providers/meeting/mock";
import { SimulatedPaymentProvider } from "../providers/payment/simulated";

const ngo = (over: Partial<Ngo> = {}): Ngo => ({ id: "ngo-1", name: "Test Trust", verified: true, payoutAccounts: { simulated: "acct_1" }, ...over });

function deps(over: Partial<Deps> = {}): Deps & { payments: SimulatedPaymentProvider } {
  return { ngos: new ManualNgoSource([ngo(), ngo({ id: "ngo-2", verified: false })]), payments: new SimulatedPaymentProvider(), meetings: new MockMeetingProvider(), store: new MemoryImpactStore(), ...over } as never;
}

const payload = (over: Record<string, unknown> = {}) => ({
  event: "booking.paid",
  id: "evt_1",
  platform: "demomentors",
  booking: {
    id: "bk_1",
    title: "Career call",
    startsAt: "2026-12-20T15:00:00Z",
    durationMins: 45,
    expert: { id: "ex_1", name: "Aditi Rao", ngoId: "ngo-1" },
    attendee: { name: "Ishaan Verma", email: "ishaan@example.com" }
  },
  payment: { id: "pay_1", amount: 149900, currency: "INR" },
  ...over
});

const adapter = new GenericWebhookAdapter(() => "s3cret");
const event = (over?: Record<string, unknown>) => adapter.parse(payload(over));

test("happy path pays the NGO, creates the call and builds both cards", async () => {
  const d = deps();
  const rec = await handleHostEvent(event(), d);
  assert.equal(rec.status, "complete");
  assert.equal(rec.payout.amount.amount, 149900);
  assert.equal(rec.payout.amount.currency, "inr");
  assert.equal(rec.ngoId, "ngo-1");
  assert.match(rec.meeting!.joinUrl, /^https:\/\//);
  assert.match(rec.cards.expert.shareText, /Test Trust/);
  assert.ok(!JSON.stringify(rec.cards).includes("Ishaan"), "attendee name must not appear on a public card");
  assert.match(rec.id, /^imp_[a-f0-9]{32}$/);
});

test("same payment delivered twice pays once", async () => {
  const d = deps();
  const a = await handleHostEvent(event(), d);
  const b = await handleHostEvent(event(), d);
  assert.equal(a.id, b.id);
  assert.equal(a.payout.id, b.payout.id);
  assert.equal((await d.store.list()).length, 1);
});

test("simultaneous deliveries of one payment pay once", async () => {
  let paid = 0;
  const inner = new SimulatedPaymentProvider();
  const payments: PaymentProvider = { id: "slow", payout: async (i) => { paid++; await new Promise((r) => setTimeout(r, 20)); return inner.payout(i); } };
  const d = deps({ payments });
  const [a, b] = await Promise.all([handleHostEvent(event(), d), handleHostEvent(event(), d)]);
  assert.equal(a.id, b.id);
  assert.equal(paid, 1);
});

test("unverified NGO blocks the payout", async () => {
  let paid = 0;
  const payments: PaymentProvider = { id: "x", payout: async () => (paid++, {} as never) };
  const bad = payload();
  (bad.booking.expert as { ngoId: string }).ngoId = "ngo-2";
  await assert.rejects(handleHostEvent(event(bad), deps({ payments })), (e: KaasError) => e.code === "NGO_NOT_VERIFIED");
  assert.equal(paid, 0);
});

test("missing pledge fails; a KAAS-held pledge is used", async () => {
  const p = payload();
  delete (p.booking.expert as { ngoId?: string }).ngoId;
  const d = deps();
  await assert.rejects(handleHostEvent(event(p), d), (e: KaasError) => e.code === "NO_NGO_PLEDGE");
  await d.store.setPledge("demomentors", "ex_1", "ngo-1");
  assert.equal((await handleHostEvent(event(p), d)).ngoId, "ngo-1");
});

test("payout percent is applied", async () => {
  const rec = await handleHostEvent(event(), deps({ payoutPercent: 50 }));
  assert.equal(rec.payout.amount.amount, 74950);
});

test("a failed call link keeps the payout and a retry does not pay twice", async () => {
  let attempts = 0;
  const meetings: MeetingProvider = { id: "flaky", create: async () => { if (attempts++ === 0) throw new Error("zoom down"); return { id: "m1", joinUrl: "https://meet.example/m1" }; } };
  const d = deps({ meetings });
  await assert.rejects(handleHostEvent(event(), d), (e: KaasError) => e.code === "MEETING_FAILED");
  const saved = await d.store.getByPayment("demomentors", "pay_1");
  assert.equal(saved?.status, "meeting_failed");
  const rec = await handleHostEvent(event(), d);
  assert.equal(rec.status, "complete");
  assert.equal(rec.payout.id, saved!.payout.id);
  assert.equal(rec.meeting!.id, "m1");
});

test("a host-supplied meeting link is used as is", async () => {
  const p = payload();
  (p.booking as { meetingUrl?: string }).meetingUrl = "https://host.example/room/9";
  assert.equal((await handleHostEvent(event(p), deps())).meeting!.joinUrl, "https://host.example/room/9");
});

test("webhook signature: valid, tampered, stale, unknown platform", () => {
  const raw = JSON.stringify(payload());
  const ok = { "x-kaas-platform": "demomentors", "x-kaas-signature": signWebhook("s3cret", raw) };
  assert.doesNotThrow(() => adapter.verify({ headers: ok, rawBody: raw }));
  assert.throws(() => adapter.verify({ headers: ok, rawBody: raw + " " }), (e: KaasError) => e.status === 401);
  const stale = { ...ok, "x-kaas-signature": signWebhook("s3cret", raw, Math.floor(Date.now() / 1000) - 3600) };
  assert.throws(() => adapter.verify({ headers: stale, rawBody: raw }), (e: KaasError) => e.status === 401);
  assert.throws(() => adapter.verify({ headers: { ...ok, "x-kaas-signature": signWebhook("wrong", raw) }, rawBody: raw }), (e: KaasError) => e.status === 401);
  assert.throws(() => new GenericWebhookAdapter(() => undefined).verify({ headers: ok, rawBody: raw }), (e: KaasError) => e.status === 401);
  assert.throws(() => adapter.verify({ headers: {}, rawBody: raw }), (e: KaasError) => e.status === 401);
});

test("webhook payload validation", () => {
  const cases: Array<[string, Record<string, unknown>]> = [
    ["wrong event", { event: "booking.created" }],
    ["fractional amount", { payment: { id: "p", amount: 10.5, currency: "inr" } }],
    ["zero amount", { payment: { id: "p", amount: 0, currency: "inr" } }],
    ["bad currency", { payment: { id: "p", amount: 100, currency: "rupees" } }],
    ["bad platform", { platform: "Bad Platform!" }]
  ];
  for (const [name, over] of cases) assert.throws(() => adapter.parse(payload(over)), (e: KaasError) => e.code === "INVALID_PAYLOAD", name);
  assert.throws(() => adapter.parse(null), (e: KaasError) => e.code === "INVALID_PAYLOAD");
  const noEmail = payload();
  (noEmail.booking.attendee as { email: string }).email = "nope";
  assert.throws(() => adapter.parse(noEmail), (e: KaasError) => e.code === "INVALID_PAYLOAD");
});

test("example creator/follower adapter maps onto core types", () => {
  const ev = fromCreatorServiceBooking({
    id: "s1", paymentId: "p1", creator: { id: "c1", name: "Rohan", pledgedNgoId: "ngo-1" }, follower: { email: "a@b.co" },
    scheduledAt: new Date("2026-12-20T10:00:00Z"), durationMins: 60, priceMinor: 199900, currency: "INR"
  });
  assert.equal(ev.booking.expert.ngoId, "ngo-1");
  assert.equal(ev.payment.amount.currency, "inr");
  assert.equal(ev.booking.startsAt, "2026-12-20T10:00:00.000Z");
});
