import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { GenericWebhookAdapter, signWebhook } from "../adapters";
import { MemoryImpactStore } from "../core";
import { MockMeetingProvider } from "../providers/meeting/mock";
import { DEMO_NGOS } from "../providers/ngo/demo-ngos";
import { ManualNgoSource } from "../providers/ngo/manual-list";
import { SimulatedPaymentProvider } from "../providers/payment/simulated";
import { createRouter, type ApiRequest } from "../server/router";
import { esc } from "../server/pages";

const SECRET = "test-secret";
const route = () =>
  createRouter({
    deps: { ngos: new ManualNgoSource(DEMO_NGOS), payments: new SimulatedPaymentProvider(), meetings: new MockMeetingProvider(), store: new MemoryImpactStore() },
    adapter: new GenericWebhookAdapter(() => SECRET),
    baseUrl: "https://kaas.test",
    widgetSource: readFileSync("public/embed/kaas-widget.js", "utf8")
  });

const signed = (method: string, path: string, body = "", platform = "demomentors"): ApiRequest => ({
  method, path, query: new URLSearchParams(), rawBody: body,
  headers: { "x-kaas-platform": platform, "x-kaas-signature": signWebhook(SECRET, body) }
});
const get = (path: string): ApiRequest => ({ method: "GET", path, query: new URLSearchParams(), headers: {}, rawBody: "" });

const body = (over: Record<string, unknown> = {}) =>
  JSON.stringify({
    event: "booking.paid", platform: "demomentors",
    booking: { id: "bk_1", startsAt: "2026-12-20T15:00:00Z", durationMins: 30, expert: { id: "e1", name: "Aditi <b>Rao</b>", ngoId: DEMO_NGOS[0].id }, attendee: { email: "a@b.co" } },
    payment: { id: "pay_1", amount: 100000, currency: "inr" }, ...over
  });

test("POST /api/v1/events pays, returns card URLs, and the public card renders escaped", async () => {
  const r = route();
  const res = await r(signed("POST", "/api/v1/events", body()));
  assert.equal(res.status, 200);
  const out = JSON.parse(res.body);
  assert.match(out.impactId, /^imp_[a-f0-9]{32}$/);
  assert.equal(out.payout.amount, 100000);
  assert.ok(out.meeting.joinUrl);

  const page = await r(get(`/embed/impact/${out.impactId}`));
  assert.equal(page.status, 200);
  assert.match(page.headers["content-security-policy"], /frame-ancestors \*/);
  assert.ok(!page.body.includes("<b>Rao</b>"), "host-supplied names must be HTML-escaped");
  assert.ok(!page.body.includes("a@b.co") && !page.body.includes(out.meeting.joinUrl), "no attendee email or call link on the public page");

  const svg = await r(get(`/embed/impact/${out.impactId}/card.svg`));
  assert.equal(svg.headers["content-type"], "image/svg+xml; charset=utf-8");
  assert.ok(svg.body.startsWith("<svg") && !svg.body.includes("<b>"));
});

test("replayed event returns the same impact id", async () => {
  const r = route();
  const a = JSON.parse((await r(signed("POST", "/api/v1/events", body()))).body);
  const b = JSON.parse((await r(signed("POST", "/api/v1/events", body()))).body);
  assert.equal(a.impactId, b.impactId);
});

test("unsigned, tampered and platform-mismatched requests are rejected", async () => {
  const r = route();
  assert.equal((await r({ ...get("/api/v1/events"), method: "POST", rawBody: body() })).status, 401);
  const tampered = signed("POST", "/api/v1/events", body());
  tampered.rawBody = body({ payment: { id: "pay_1", amount: 999999, currency: "inr" } });
  assert.equal((await r(tampered)).status, 401);
  const wrongPlatform = signed("POST", "/api/v1/events", body({ platform: "other-platform" }));
  assert.equal((await r(wrongPlatform)).status, 400);
});

test("public NGO list hides payout accounts; unknown routes and ids 404", async () => {
  const r = route();
  const list = JSON.parse((await r(get("/api/v1/ngos"))).body);
  assert.ok(list.ngos.length > 0);
  assert.ok(!JSON.stringify(list).includes("acct_"));
  assert.equal((await r(get("/nope"))).status, 404);
  assert.equal((await r(get(`/embed/impact/imp_${"0".repeat(32)}`))).status, 404);
  assert.equal((await r(get("/embed/impact/imp_short"))).status, 404);
});

test("pledge then event without ngoId; booking lookup needs a signature", async () => {
  const r = route();
  const put = await r(signed("PUT", "/api/v1/pledges", JSON.stringify({ expertId: "e1", ngoId: DEMO_NGOS[1].id })));
  assert.equal(put.status, 200);
  const noNgo = JSON.parse(body());
  delete noNgo.booking.expert.ngoId;
  const ev = await r(signed("POST", "/api/v1/events", JSON.stringify(noNgo)));
  assert.equal(ev.status, 200);
  assert.equal(JSON.parse(ev.body).ngo.id, DEMO_NGOS[1].id);
  assert.equal((await r(get("/api/v1/bookings/bk_1"))).status, 401);
  assert.equal(JSON.parse((await r(signed("GET", "/api/v1/bookings/bk_1"))).body).status, "complete");
  const bad = await r(signed("PUT", "/api/v1/pledges", JSON.stringify({ expertId: "e1", ngoId: "does-not-exist" })));
  assert.equal(bad.status, 422);
});

test("widget script is served and esc() neutralises markup", async () => {
  const w = await route()(get("/embed/kaas-widget.js"));
  assert.equal(w.status, 200);
  assert.match(w.body, /data-kaas-impact/);
  assert.equal(esc(`<script>"x"&'`), "&lt;script&gt;&quot;x&quot;&amp;&#39;");
});
