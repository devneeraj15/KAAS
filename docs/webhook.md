# Webhook and REST API reference

Base URL: wherever you run `npm run api` (default `http://localhost:8787`).

All **server-to-server** calls are signed. Public card and NGO endpoints are not.

## Signing

Every signed request carries two headers:

| Header | Value |
| --- | --- |
| `X-KAAS-Platform` | Your platform id: 2 to 40 characters of `a-z`, `0-9`, `-` (for example `mentorcruise`). |
| `X-KAAS-Signature` | `t=<unix seconds>,v1=<hex>` where `<hex>` is `HMAC-SHA256(secret, "<t>.<raw request body>")`. |

Sign the **exact bytes** you send. Requests whose timestamp is more than 5 minutes off are rejected, so replayed captures expire.

Secrets are set on the KAAS server with `KAAS_WEBHOOK_SECRET` (one for everyone) or `KAAS_WEBHOOK_SECRETS='{"mentorcruise":"...","clarity":"..."}'` (one per platform).

**Node**

```js
import { createHmac } from "node:crypto";
const body = JSON.stringify(payload);
const t = Math.floor(Date.now() / 1000);
const v1 = createHmac("sha256", SECRET).update(`${t}.${body}`).digest("hex");
await fetch(`${KAAS}/api/v1/events`, {
  method: "POST",
  headers: { "content-type": "application/json", "x-kaas-platform": "mentorcruise", "x-kaas-signature": `t=${t},v1=${v1}` },
  body
});
```

**Python**

```python
import hmac, hashlib, json, time, requests
body = json.dumps(payload, separators=(",", ":"))
t = int(time.time())
v1 = hmac.new(SECRET.encode(), f"{t}.{body}".encode(), hashlib.sha256).hexdigest()
requests.post(f"{KAAS}/api/v1/events", data=body, headers={
    "content-type": "application/json", "x-kaas-platform": "mentorcruise", "x-kaas-signature": f"t={t},v1={v1}"})
```

## `POST /api/v1/events`: a paid booking

Send this once the attendee's payment for a 1:1 has succeeded.

```json
{
  "event": "booking.paid",
  "id": "evt_123",
  "platform": "mentorcruise",
  "occurredAt": "2026-12-18T10:00:00Z",
  "booking": {
    "id": "bk_789",
    "title": "1:1 career call",
    "startsAt": "2026-12-22T15:30:00Z",
    "durationMins": 45,
    "meetingUrl": null,
    "expert": { "id": "ex_42", "name": "Aditi Rao", "email": "aditi@example.com", "handle": "aditirao", "ngoId": "33333333-3333-4333-8333-333333333333" },
    "attendee": { "id": "at_7", "name": "Ishaan Verma", "email": "ishaan@example.com" }
  },
  "payment": { "id": "pay_456", "amount": 149900, "currency": "INR" }
}
```

| Field | Required | Notes |
| --- | --- | --- |
| `event` | yes | Must be `booking.paid`. |
| `platform` | yes | Must equal the `X-KAAS-Platform` header. |
| `id`, `occurredAt` | no | For your own logs. |
| `booking.id` | yes | Your id for the booking. |
| `booking.startsAt` | yes | ISO 8601 date-time. |
| `booking.durationMins` | yes | 1 to 1440. |
| `booking.meetingUrl` | no | If you already made a call link, send it and KAAS uses it. Otherwise KAAS creates one. |
| `booking.expert.id`, `.name` | yes | `ngoId` is the NGO the expert picked (see `GET /api/v1/ngos`). Omit it if you stored the choice with `PUT /api/v1/pledges`. |
| `booking.attendee.email` | yes | `name` and `id` optional. Never shown on public cards. |
| `payment.id` | yes | **The idempotency key.** Unique per payment. |
| `payment.amount` | yes | Positive integer in the currency's smallest unit (paise, cents). |
| `payment.currency` | yes | ISO 4217 code, any case. |

**Response `200`**

```json
{
  "impactId": "imp_0f3c9d6e0f2a4c1d8e7b5a4c3d2e1f00",
  "status": "complete",
  "payout": { "id": "tr_...", "status": "paid", "amount": 149900, "currency": "inr" },
  "ngo": { "id": "33333333-3333-4333-8333-333333333333" },
  "meeting": { "id": "8430532871", "joinUrl": "https://zoom.us/j/8430532871", "hostUrl": "https://zoom.us/s/..." },
  "cardUrl": "https://kaas.example/embed/impact/imp_0f3c...",
  "cardImage": { "expert": ".../card.svg?as=expert", "attendee": ".../card.svg?as=attendee" }
}
```

Store `impactId`. Show `meeting.joinUrl` to the attendee and `meeting.hostUrl` to the expert.

**Safe to retry.** The same `payment.id` returns the same `impactId` and never pays twice. If KAAS paid the NGO but could not create a call link it answers `502 MEETING_FAILED`; retry the same request and only the link is redone.

## `PUT /api/v1/pledges`: save an expert's NGO choice

Signed. Body: `{ "expertId": "ex_42", "ngoId": "..." }`. Returns `422` if the NGO is unknown or not verified.

## `GET /api/v1/bookings/:bookingId`: look up the result

Signed (empty body). Returns the same shape as the event response, scoped to your platform.

## Public endpoints

| Endpoint | Returns |
| --- | --- |
| `GET /api/v1/ngos` | Verified NGOs (payout account ids are never included). CORS open. |
| `GET /embed/impact/:impactId?as=expert\|attendee` | The shareable card page, built to be iframed. |
| `GET /embed/impact/:impactId/card.svg?as=...` | The card as a 1200x630 image. |
| `GET /embed/kaas-widget.js` | The drop-in widget script. |
| `GET /healthz` | `{ "ok": true }`. |

The card id is 128 bits of randomness and is the only thing protecting a card URL, so treat it as semi-public: it carries the NGO, amount, expert name and date, never an attendee's name or email, and never a call link.

## Errors

Every error is `{ "error": { "code": "...", "message": "..." } }`.

| Status | Code | Meaning |
| --- | --- | --- |
| 400 | `INVALID_PAYLOAD` | Body is not valid JSON or fails validation. The message says which field. |
| 401 | `UNAUTHORIZED` | Missing, stale or wrong signature, or unknown platform. |
| 404 | `NOT_FOUND` | No such route, card or booking. |
| 422 | `NO_NGO_PLEDGE` / `NGO_NOT_FOUND` / `NGO_NOT_VERIFIED` / `NO_PAYOUT_ACCOUNT` | The expert's NGO cannot receive funds. Nothing was paid. |
| 502 | `MEETING_FAILED` | Paid, but no call link yet. Retry the same request. |
