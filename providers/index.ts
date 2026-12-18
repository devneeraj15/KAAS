import { MemoryImpactStore } from "../core/memory-store";
import type { Deps } from "../core/impact";
import type { ImpactStore, MeetingProvider, NgoSource, PaymentProvider } from "../core/ports";
import { DEMO_NGOS } from "./ngo/demo-ngos";
import { ManualNgoSource } from "./ngo/manual-list";
import { MockMeetingProvider } from "./meeting/mock";
import { SimulatedPaymentProvider } from "./payment/simulated";

/**
 * Server-side wiring from environment variables. Real providers are imported
 * lazily so a demo or test never pulls in Stripe/Zoom/server-only modules.
 *
 *   KAAS_PAYMENT_PROVIDER = simulated (default) | stripe_connect
 *   KAAS_MEETING_PROVIDER = mock (default) | zoom
 *   KAAS_NGO_SOURCE       = demo (default) | file   (file: KAAS_NGO_FILE=path/to/ngos.json)
 *   KAAS_STORE            = memory (default) | file (file: KAAS_DATA_FILE, default .data/kaas.json)
 *   KAAS_PAYOUT_PERCENT   = 100 (default)
 */
export async function createDepsFromEnv(env: Record<string, string | undefined> = process.env): Promise<Deps> {
  return {
    payments: await paymentProvider(env.KAAS_PAYMENT_PROVIDER),
    meetings: await meetingProvider(env.KAAS_MEETING_PROVIDER),
    ngos: await ngoSource(env),
    store: await store(env),
    payoutPercent: env.KAAS_PAYOUT_PERCENT ? Number(env.KAAS_PAYOUT_PERCENT) : 100
  };
}

async function paymentProvider(name = "simulated"): Promise<PaymentProvider> {
  if (name === "simulated") return new SimulatedPaymentProvider();
  if (name === "stripe_connect") return new (await import("./payment/stripe-connect")).StripeConnectProvider();
  throw new Error(`Unknown KAAS_PAYMENT_PROVIDER "${name}"`);
}

async function meetingProvider(name = "mock"): Promise<MeetingProvider> {
  if (name === "mock") return new MockMeetingProvider();
  if (name === "zoom") return new (await import("./meeting/zoom")).ZoomMeetingProvider();
  throw new Error(`Unknown KAAS_MEETING_PROVIDER "${name}"`);
}

async function ngoSource(env: Record<string, string | undefined>): Promise<NgoSource> {
  const name = env.KAAS_NGO_SOURCE ?? "demo";
  if (name === "demo") return new ManualNgoSource(DEMO_NGOS);
  if (name === "file") {
    if (!env.KAAS_NGO_FILE) throw new Error("KAAS_NGO_FILE is required when KAAS_NGO_SOURCE=file");
    const { readFileSync } = await import("node:fs");
    return new ManualNgoSource(JSON.parse(readFileSync(env.KAAS_NGO_FILE, "utf8")));
  }
  throw new Error(`Unknown KAAS_NGO_SOURCE "${name}"`);
}

async function store(env: Record<string, string | undefined>): Promise<ImpactStore> {
  const name = env.KAAS_STORE ?? "memory";
  if (name === "memory") return new MemoryImpactStore();
  if (name === "file") return new (await import("./store/json-file")).JsonFileImpactStore(env.KAAS_DATA_FILE ?? ".data/kaas.json");
  throw new Error(`Unknown KAAS_STORE "${name}"`);
}
