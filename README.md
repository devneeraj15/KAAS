# Karma as a Service (KAAS)

**Turn any paid 1:1 call into a donation: the session fee goes straight to a verified NGO the expert picks, the call link is set up, and both sides get a shareable impact card.**

KAAS plugs into any booking or mentoring platform (MentorCruise, Clarity, Preplaced, Goodera, or your own). Your platform keeps its checkout and calendar; it sends KAAS one signed event and shows one widget.

**Live demo:** <https://devneeraj15.github.io/KAAS/> (a fictional platform called *DemoMentors*, seeded data, no sign-up; money and call links are simulated). Open **For platforms** in the sidebar to fire a sample webhook in your browser.

## How it works

```mermaid
sequenceDiagram
    participant A as Attendee
    participant P as Your platform
    participant K as KAAS
    participant N as NGO
    A->>P: Books and pays for a 1:1
    P->>K: POST /api/v1/events (signed booking.paid)
    K->>K: Check the expert's NGO is verified
    K->>N: Pay the session fee (Stripe Connect, or your provider)
    K->>K: Create the call link, build both impact cards
    K-->>P: impactId, call link, card URL
    P->>A: Confirmation page with the KAAS widget
```

1. The expert picks a verified NGO once (`GET /api/v1/ngos`, then `PUT /api/v1/pledges`, or send `expert.ngoId` with each event).
2. When a booking is paid, your server sends one signed `booking.paid` event.
3. KAAS pays the NGO, creates the call link (unless you sent one) and returns an `impactId`.
4. Your confirmation page renders the widget: the attendee and the expert each get a card they can copy, share or download.

Safe to retry: the same `payment.id` never pays an NGO twice.

## 10-minute integration

**1. Run KAAS (2 min).** Needs Node 22+.

```bash
npm ci --ignore-scripts
KAAS_WEBHOOK_SECRET=dev-secret npm run api      # http://localhost:8787
```

Defaults are safe for trying it out: simulated payouts, mock call links, a fictional NGO list, in-memory storage.

**2. Send a test event (1 min).**

```bash
KAAS_WEBHOOK_SECRET=dev-secret npm run sample-event
```

You get back an `impactId`, a call link and a `cardUrl`. Open the card URL in a browser.

**3. Send real events from your backend (4 min).** Copy the Node or Python snippet from [docs/webhook.md](docs/webhook.md#signing) and post this payload when a payment succeeds:

```json
{
  "event": "booking.paid",
  "platform": "mentorcruise",
  "booking": {
    "id": "bk_789",
    "title": "1:1 career call",
    "startsAt": "2026-12-22T15:30:00Z",
    "durationMins": 45,
    "expert": { "id": "ex_42", "name": "Aditi Rao", "ngoId": "33333333-3333-4333-8333-333333333333" },
    "attendee": { "name": "Ishaan Verma", "email": "ishaan@example.com" }
  },
  "payment": { "id": "pay_456", "amount": 149900, "currency": "INR" }
}
```

Amounts are integers in the smallest unit (paise or cents). Every field is documented in [docs/webhook.md](docs/webhook.md).

**4. Show the card (2 min).** Store the returned `impactId`, then on the confirmation page:

```html
<div data-kaas-impact="IMPACT_ID" data-kaas-side="attendee"></div>
<script src="https://YOUR-KAAS-HOST/embed/kaas-widget.js" async></script>
```

Use `data-kaas-side="expert"` on the expert's dashboard. Prefer an iframe? Point it at `https://YOUR-KAAS-HOST/embed/impact/IMPACT_ID?as=attendee`. The card also exists as an image at `/embed/impact/IMPACT_ID/card.svg`.

**5. Go live.** Set a real secret, choose providers (below), and put the server behind HTTPS.

## Two ways to integrate

| | REST / webhook API | Widget / iframe |
| --- | --- | --- |
| For | Your backend | Your booking confirmation page |
| What it does | Sends the paid booking, returns the call link and `impactId` | Shows the shareable card to attendee and expert |
| Auth | HMAC-signed requests | None needed (the card id is unguessable and carries no personal data) |
| Docs | [docs/webhook.md](docs/webhook.md) | above |

## White-label it

Everything partner-specific lives in one file: [`kaas.config.ts`](kaas.config.ts).

| Option | What it controls |
| --- | --- |
| `platform.name` | "KAAS on *name*" in titles and badges. Empty = no partner name. |
| `platform.logoText` / `platform.logoUrl` | Wordmark text, or a logo image. |
| `platform.profileUrlBase` | The profile link shown to experts (empty hides it). |
| `platform.hostNav` | Your platform's own sidebar items in the demo UI (empty hides them). |
| `theme.*` | Accent, ink, canvas and cream colours. |
| `vocabulary.*` | The words for each side: "expert"/"attendee" by default ("mentor"/"mentee", "coach"/"client"...). |
| `copy.*` | Hero badge, hero text, "why" heading and footer. `{product}`, `{platform}`, `{experts}`, `{Attendees}` etc. are filled in. |

It ships set to the fictional **DemoMentors**; blank `platform.name`, `logoText`, `profileUrlBase` and `hostNav` for a neutral build.

### Server options (environment)

| Variable | Default | Meaning |
| --- | --- | --- |
| `KAAS_WEBHOOK_SECRET` / `KAAS_WEBHOOK_SECRETS` | none | Shared secret, or a JSON map of platform id to secret. Without one, signed endpoints reject everything. |
| `KAAS_PAYMENT_PROVIDER` | `simulated` | `simulated` or `stripe_connect` (needs `STRIPE_SECRET_KEY`). |
| `KAAS_MEETING_PROVIDER` | `mock` | `mock` or `zoom` (needs the `ZOOM_*` variables). |
| `KAAS_NGO_SOURCE` | `demo` | `demo` (fictional NGOs) or `file` with `KAAS_NGO_FILE=ngos.json`. |
| `KAAS_STORE` | `memory` | `memory` or `file` (`KAAS_DATA_FILE`, default `.data/kaas.json`). |
| `KAAS_PAYOUT_PERCENT` | `100` | Share of the fee sent to the NGO. |
| `KAAS_PUBLIC_URL` | `http://localhost:PORT` | Public origin used in card URLs. |
| `KAAS_FRAME_ANCESTORS` | `*` | Sites allowed to iframe the card page. |
| `PORT` | `8787` | Listen port. |

Payment, NGO source, call-link provider, storage and host platform are each a small interface, so Razorpay, a giving platform's API or another host can be added without touching core logic: see [docs/adapters-and-providers.md](docs/adapters-and-providers.md).

## What is real and what is simulated

- **Tested:** the core flow, signature checks, payload validation, idempotency and the API routes (`npm test`), plus the browser demo.
- **Written but not run against the live services:** the Stripe Connect payout and the Zoom call-link provider. Try them with test keys first.
- **Fictional:** the demo NGOs and people. "Verified" means *you* checked an NGO's registration; KAAS does not verify NGOs.
- **Not built:** refunds and cancellations (a refunded session does not claw money back), a multi-instance database store, rate limiting, and any tax-receipt or foreign-contribution handling. Those are decisions for you and your advisers.

## Project layout

```
kaas.config.ts          white-label config (the one file partners edit)
core/                   platform-agnostic types, ports and handleHostEvent
adapters/               host platforms: webhook (generic), topmate (worked example)
providers/              payment, NGO, meeting and store implementations
server/                 standalone API + embed server (npm run api)
public/embed/           kaas-widget.js
app/, components/, lib/ the demo UI (Next.js, static export for GitHub Pages)
tests/                  npm test
docs/                   webhook reference, extension guide
```

## Develop

```bash
npm ci   # also runs `prisma generate`; add --ignore-scripts if binaries.prisma.sh is blocked (the API server does not need it)
npm run dev        # demo UI at http://localhost:3000
npm run api        # API and embeds at http://localhost:8787
npm test           # unit and API tests
npm run typecheck
```

The demo UI is deployed as a static site to GitHub Pages by `.github/workflows/deploy.yml`; the API server is a separate Node process you host yourself.

## Partner with me

Running a mentoring, coaching or expert-booking platform and want your sessions to fund causes? I'd like to help you integrate KAAS: the adapter work, the NGO shortlist and the launch.

- Open an issue on this repo with the platform you run and your booking volume.
- Or find me on GitHub: [@devneeraj15](https://github.com/devneeraj15).

Already using it? Pull requests for new adapters (Razorpay, Cashfree, other call providers, NGO sources) are welcome.
