# Extending KAAS: adapters and providers

Everything a partner may need to swap sits behind a small interface in `core/ports.ts`. Core logic (`core/impact.ts`) never imports a concrete implementation.

| Interface | Job | Shipped implementations | Select with |
| --- | --- | --- | --- |
| `HostAdapter` | Authenticate and translate a platform's events | `adapters/webhook` (generic, signed JSON), `adapters/topmate` (worked example) | wired in `server/index.ts` |
| `PaymentProvider` | Move the fee to the NGO. Must be idempotent on `idempotencyKey` | `simulated`, `stripe_connect` | `KAAS_PAYMENT_PROVIDER` |
| `NgoSource` | Say which NGOs exist and are verified | `demo` (fictional), `file` (your JSON list) | `KAAS_NGO_SOURCE` |
| `MeetingProvider` | Create the call link | `mock`, `zoom` | `KAAS_MEETING_PROVIDER` |
| `ImpactStore` | Persist records and expert pledges | `memory`, `file` (JSON) | `KAAS_STORE` |

## Add a payment provider (for example Razorpay)

1. Create `providers/payment/razorpay.ts` with `class RazorpayProvider implements PaymentProvider`.
2. In `payout()`, send the money and pass `input.idempotencyKey` to the provider's idempotency mechanism. Return `{ id, status, amount, destination }`.
3. Read the NGO's destination from `input.ngo.payoutAccounts.razorpay`.
4. Register it in `providers/index.ts` under a new name, then set `KAAS_PAYMENT_PROVIDER=razorpay`.

## Plug in a giving platform as the NGO source

Implement `NgoSource` (`list()` and `get(id)`), map the platform's records to `Ngo` (`verified`, `payoutAccounts`), and register it in `providers/index.ts`. Until then, a hand-curated list works:

```json
[
  {
    "id": "ngo-akshar",
    "name": "Akshar Learning Trust",
    "verified": true,
    "payoutAccounts": { "stripe_connect": "acct_..." },
    "category": "Education",
    "city": "Nashik",
    "registrations": { "80G": "..." }
  }
]
```

`KAAS_NGO_SOURCE=file KAAS_NGO_FILE=./ngos.json`. **"verified" is your claim.** KAAS does not check registrations.

## Add a host platform with its own payload format

If a platform cannot send the generic payload, write an adapter:

1. `adapters/<platform>/index.ts` implementing `HostAdapter`: `verify()` checks the platform's own signature scheme, `parse()` returns a `HostEvent` (expert, booking, payment, session time, attendee).
2. Register it in `server/index.ts` and route its webhook URL to `handleHostEvent`.

`adapters/topmate/index.ts` shows the mapping for a creator/follower/service shaped platform.

## Money flow

KAAS pays the NGO from the balance of the payment provider you connect (for Stripe: your platform account's balance, by transfer to the NGO's connected account). It does not collect the attendee's payment; your platform does. How your platform funds that balance, who is merchant of record, and any tax-receipt or foreign-contribution rules (for example 80G or FCRA in India) are business and legal decisions this code does not make for you.
