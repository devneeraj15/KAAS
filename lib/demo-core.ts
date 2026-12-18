"use client";

/**
 * Browser-side wiring of the platform-agnostic core for the static demo.
 * The demo runs the same `handleHostEvent` the API server runs, with simulated
 * money and mock call links, so what visitors click is the real flow.
 * (Import only browser-safe modules here: never adapters/webhook or providers/index.)
 */
import { fromCreatorServiceBooking } from "@/adapters/topmate";
import { MemoryImpactStore, handleHostEvent, type HostEvent, type ImpactRecord } from "@/core";
import { MockMeetingProvider } from "@/providers/meeting/mock";
import { DEMO_NGOS } from "@/providers/ngo/demo-ngos";
import { ManualNgoSource } from "@/providers/ngo/manual-list";
import { SimulatedPaymentProvider } from "@/providers/payment/simulated";

export const DEMO_PLATFORM_ID = "demomentors";
const KEY = "kaas_demo_impact_v1";

const store = new MemoryImpactStore();
const deps = {
  ngos: new ManualNgoSource(DEMO_NGOS),
  payments: new SimulatedPaymentProvider(),
  meetings: new MockMeetingProvider(),
  store
};

type Saved = Record<string, ImpactRecord>;

function readSaved(): Saved {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

export function loadDemoImpact(sessionId: string): ImpactRecord | null {
  return readSaved()[sessionId] ?? null;
}

export function clearDemoImpact() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
}

/** Turn a demo session (as stored by client-db) into the event a host platform would send. */
export function demoEventFromSession(session: any, paymentId: string): HostEvent {
  return fromCreatorServiceBooking(
    {
      id: session.id,
      paymentId,
      creator: { id: session.mentorId, name: session.mentor?.name ?? "Expert", email: session.mentor?.email, handle: session.mentor?.handle, pledgedNgoId: session.ngoId },
      follower: { id: session.menteeId, name: session.mentee?.name, email: session.mentee?.email ?? "attendee@demomentors.example" },
      serviceTitle: session.mentor?.serviceTitle,
      scheduledAt: session.scheduledAt,
      durationMins: session.mentor?.durationMins ?? 45,
      priceMinor: session.priceCents,
      currency: session.currency
    },
    DEMO_PLATFORM_ID
  );
}

/** Run the full flow in the browser and remember the result for the confirmation screen. */
export async function runDemoEvent(event: HostEvent, sessionId?: string): Promise<ImpactRecord> {
  const record = await handleHostEvent(event, deps);
  if (sessionId) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...readSaved(), [sessionId]: record }));
    } catch {}
  }
  return record;
}
