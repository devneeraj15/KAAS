// Sends one signed sample booking.paid event to a running KAAS API.
//   KAAS_WEBHOOK_SECRET=dev-secret node scripts/send-sample-event.mjs [http://localhost:8787]
import { createHmac } from "node:crypto";

const base = (process.argv[2] ?? process.env.KAAS_URL ?? "http://localhost:8787").replace(/\/$/, "");
const secret = process.env.KAAS_WEBHOOK_SECRET;
if (!secret) {
  console.error("Set KAAS_WEBHOOK_SECRET to the same value the API server uses.");
  process.exit(1);
}

const ngos = await (await fetch(`${base}/api/v1/ngos`)).json();
const ngoId = ngos.ngos?.[0]?.id;
if (!ngoId) {
  console.error("The API returned no verified NGOs. Check KAAS_NGO_SOURCE.");
  process.exit(1);
}

const platform = process.env.KAAS_PLATFORM ?? "demomentors";
const body = JSON.stringify({
  event: "booking.paid",
  platform,
  booking: {
    id: `bk_${Date.now()}`,
    title: "1:1 career call",
    startsAt: new Date(Date.now() + 2 * 86400e3).toISOString(),
    durationMins: 45,
    expert: { id: "expert_1", name: "Sample Expert", ngoId },
    attendee: { name: "Sample Attendee", email: "attendee@example.com" }
  },
  payment: { id: `pay_${Date.now()}`, amount: 149900, currency: "INR" }
});
const t = Math.floor(Date.now() / 1000);
const v1 = createHmac("sha256", secret).update(`${t}.${body}`).digest("hex");

const res = await fetch(`${base}/api/v1/events`, {
  method: "POST",
  headers: { "content-type": "application/json", "x-kaas-platform": platform, "x-kaas-signature": `t=${t},v1=${v1}` },
  body
});
const out = await res.json();
console.log(res.status, JSON.stringify(out, null, 2));
if (res.ok) console.log(`\nOpen the card: ${out.cardUrl}?as=attendee`);
process.exit(res.ok ? 0 : 1);
