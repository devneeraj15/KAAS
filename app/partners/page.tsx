"use client";

import { useEffect, useState } from "react";
import { Check, Copy, HeartHandshake, Plug, Play } from "lucide-react";
import { parseBookingPaid } from "@/adapters/webhook/parse";
import type { ImpactRecord } from "@/core";
import { runDemoEvent } from "@/lib/demo-core";
import { BRAND, VOCAB } from "@/lib/kaas-config";
import { clientGetMentors } from "@/lib/client-db";
import { formatMoney } from "@/lib/format";
import { Badge, Button, Card } from "@/components/ui";
import { PageContainer, PageHeader } from "@/components/layout/page";

const STEPS = [
  { title: "Your platform sends one event", body: "When a paid 1:1 is confirmed, POST a signed booking.paid JSON to KAAS. That is the only required call." },
  { title: "KAAS does the rest", body: "It checks the NGO the expert picked is verified, pays the fee to it, creates the call link and builds a shareable impact card for each side." },
  { title: "Show the card on your confirmation page", body: "Drop in the widget (one div and one script) or iframe the card URL. Both sides can copy, share or download it." }
];

function CodeBlock({ label, code }: { label: string; code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <p className="text-[13px] font-semibold text-ink">{label}</p>
        <button
          type="button"
          className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink cursor-pointer"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            } catch {}
          }}
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto rounded-control border border-line bg-cream p-3.5 text-[12px] leading-relaxed text-ink">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function buildPayload() {
  const expert = clientGetMentors()[0];
  return {
    event: "booking.paid",
    id: "evt_demo_001",
    platform: "demomentors",
    occurredAt: "2026-12-18T10:00:00Z",
    booking: {
      id: "bk_demo_001",
      title: expert?.serviceTitle ?? "1:1 career call",
      startsAt: "2026-12-22T15:30:00Z",
      durationMins: expert?.durationMins ?? 45,
      expert: { id: expert?.id ?? "expert_1", name: expert?.name ?? "Sample Expert", handle: expert?.handle, ngoId: expert?.defaultNgoId },
      attendee: { name: "Sample Attendee", email: "attendee@example.com" }
    },
    payment: { id: `pay_demo_${Date.now().toString(36)}`, amount: expert?.priceCents ?? 149900, currency: "INR" }
  };
}

export default function PartnersPage() {
  const [result, setResult] = useState<ImpactRecord | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);

  // Built after mount: it reads browser storage and a timestamp, which would not match the prerendered HTML.
  const [payload, setPayload] = useState<ReturnType<typeof buildPayload> | null>(null);
  useEffect(() => setPayload(buildPayload()), []);


  const send = async () => {
    setRunning(true);
    setError(null);
    try {
      // Same parser and same core the API server uses; only the transport differs.
      if (!payload) return;
      setResult(await runDemoEvent(parseBookingPaid(payload)));
    } catch (e: any) {
      setError(e?.message ?? "The sample event failed.");
    } finally {
      setRunning(false);
    }
  };

  return (
    <PageContainer>
      <PageHeader
        eyebrow={<Badge tone="lavender">{BRAND.module} · For platforms</Badge>}
        title={`Add ${BRAND.moduleLong} to your platform`}
        description={`Any 1:1 booking or mentoring platform can plug in. One signed webhook in, a verified NGO paid, a call link created, and a shareable impact card for the ${VOCAB.expert} and the ${VOCAB.attendee}.`}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {STEPS.map((s, i) => (
          <Card key={s.title}>
            <span className="inline-flex size-7 items-center justify-center rounded-full bg-coral-soft text-[13px] font-bold text-coral-ink">{i + 1}</span>
            <p className="mt-3 text-[15px] font-bold text-ink">{s.title}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">{s.body}</p>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <CodeBlock label="1. What your platform POSTs to /api/v1/events" code={payload ? JSON.stringify(payload, null, 2) : "Loading sample…"} />
          <CodeBlock
            label="2. Your confirmation page (after storing the returned impactId)"
            code={`<div data-kaas-impact="IMPACT_ID_FROM_RESPONSE" data-kaas-side="attendee"></div>\n<script src="https://YOUR-KAAS-HOST/embed/kaas-widget.js" async></script>`}
          />
        </div>

        <Card tone="cream">
          <div className="flex items-center gap-2">
            <Plug className="size-4 text-coral" />
            <p className="text-sm font-bold text-ink">Try it: no sign-up, nothing leaves your browser</p>
          </div>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
            This runs the same validation and the same core the API server uses, with simulated money and a mock call link.
          </p>
          <Button className="mt-4" onClick={send} disabled={running || !payload}>
            <Play className="size-4" /> {running ? "Sending…" : "Send this booking.paid event"}
          </Button>
          {error && <p className="mt-3 text-[13px] font-medium text-danger">{error}</p>}

          {result && (
            <div className="mt-5 space-y-3 animate-pop-in">
              <div className="rounded-control border border-line bg-canvas p-3.5 text-[13px]">
                <p className="font-semibold text-ink">Response</p>
                <dl className="mt-2 space-y-1 text-muted">
                  <div className="flex justify-between gap-3"><dt>Status</dt><dd className="font-medium text-ink">{result.status}</dd></div>
                  <div className="flex justify-between gap-3"><dt>Paid to NGO</dt><dd className="font-medium text-ink">{formatMoney(result.payout.amount.amount, result.payout.amount.currency)} ({result.payout.status})</dd></div>
                  <div className="flex justify-between gap-3"><dt>Call link</dt><dd className="truncate font-medium text-ink">{result.meeting?.joinUrl}</dd></div>
                </dl>
              </div>
              {(["attendee", "expert"] as const).map((side) => (
                <div key={side} className="rounded-control border border-line bg-canvas p-3.5">
                  <div className="flex items-center gap-2">
                    <HeartHandshake className="size-4 text-coral" />
                    <p className="text-[13px] font-bold text-ink">{side === "expert" ? VOCAB.Expert : VOCAB.Attendee} impact card</p>
                  </div>
                  <p className="mt-1.5 text-[15px] font-bold leading-snug text-ink">{result.cards[side].headline}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted">{result.cards[side].shareText}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </PageContainer>
  );
}
