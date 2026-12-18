"use client";

import { VOCAB } from "@/lib/kaas-config";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, CalendarDays, Clock, FlaskConical, HeartHandshake, Lock, ReceiptText, ShieldCheck } from "lucide-react";
import { clientGetSession, clientMarkSessionPaid, clientUpdateSessionZoom } from "@/lib/client-db";
import { demoEventFromSession, runDemoEvent } from "@/lib/demo-core";
import { formatMoney, formatSessionDate, formatSessionTime } from "@/lib/format";
import { Avatar, Badge, Button, ButtonLink, Card, EmptyState, PageLoader } from "@/components/ui";
import { PageContainer } from "@/components/layout/page";
import { CauseLogo } from "@/components/kaas/bits";

function SimulateCheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId");

  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    if (sessionId) {
      setSession(clientGetSession(sessionId));
    }
  }, [sessionId]);

  if (!mounted) return <PageLoader />;

  if (!sessionId || !session) {
    return (
      <PageContainer className="max-w-xl">
        <EmptyState
          icon={<ReceiptText className="size-5" />}
          title="No checkout in progress"
          description="This checkout link has expired or doesn't exist. Your bookings are safe in your dashboard."
          action={<ButtonLink href="/dashboard/mentee">Go to my bookings</ButtonLink>}
        />
      </PageContainer>
    );
  }

  if (session.status !== "PENDING") {
    return (
      <PageContainer className="max-w-xl">
        <EmptyState
          icon={<ShieldCheck className="size-5" />}
          title="This booking is already paid"
          description="Nothing more to do here. You'll find the call link in your bookings."
          action={<ButtonLink href="/dashboard/mentee">Go to my bookings</ButtonLink>}
        />
      </PageContainer>
    );
  }

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // 1. Mark session paid in client local storage
      const paymentId = `pi_sim_${crypto.randomUUID().slice(0, 8)}`;
      const paidSession = clientMarkSessionPaid(session.id, `cs_sim_${crypto.randomUUID().slice(0, 8)}`, paymentId);

      // 2. Run the same core flow a partner's webhook triggers: verify the NGO,
      //    pay out (simulated), create the call link, build both impact cards.
      const record = await runDemoEvent(demoEventFromSession(paidSession, paymentId), paidSession.id);

      // 3. Store the call link on the demo session
      clientUpdateSessionZoom(paidSession.id, record.meeting!.joinUrl, record.meeting!.hostUrl ?? record.meeting!.joinUrl, record.meeting!.id);

      // 4. Small pause so the "processing" state is visible, then back to bookings
      setTimeout(() => router.push(`/dashboard/mentee?checkout=success&session=${session.id}`), 700);
    } catch (err: any) {
      setError(err.message || "The simulated payment didn't go through.");
      setLoading(false);
    }
  };

  const amount = formatMoney(session.priceCents, session.currency);
  const mentor = session.mentor ?? {};
  const ngo = session.ngo ?? {};

  return (
    <PageContainer className="max-w-4xl">
      <Link
        href={`/book?id=${session.mentorId}`}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-4" /> Change booking
      </Link>
      <h1 className="mb-6 text-[26px] font-bold text-ink sm:text-[32px]">Confirm and pay</h1>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:items-start">
        {/* Order summary */}
        <Card padding="none">
          <div className="flex items-center gap-3.5 border-b border-line p-5 sm:p-6">
            <Avatar name={mentor.name} size="md" />
            <div className="min-w-0">
              <p className="truncate text-base font-bold text-ink">{mentor.serviceTitle || "1:1 mentorship call"}</p>
              <p className="truncate text-[13px] text-muted">with {mentor.name || mentor.email}</p>
            </div>
          </div>
          <dl className="space-y-3 p-5 text-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-2 text-muted">
                <CalendarDays className="size-4" /> Date
              </dt>
              <dd className="font-semibold text-ink">{formatSessionDate(session.scheduledAt)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-2 text-muted">
                <Clock className="size-4" /> Time
              </dt>
              <dd className="font-semibold text-ink">
                {formatSessionTime(session.scheduledAt)} · {mentor.durationMins ?? 60} min
              </dd>
            </div>
            {session.notes && (
              <div className="rounded-control bg-cream p-3 text-[13px] leading-relaxed text-ink-soft">“{session.notes}”</div>
            )}
          </dl>
          <div className="border-t border-line p-5 sm:p-6">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-subtle">Where your money goes</p>
            <div className="flex items-center gap-3">
              <CauseLogo logo={ngo.logo} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">{ngo.name}</p>
                <p className="text-xs text-muted">Settled directly · 80G receipt</p>
              </div>
              <Badge tone="mint">100%</Badge>
            </div>
          </div>
        </Card>

        {/* Payment */}
        <form onSubmit={handleCheckoutSubmit}>
          <Card padding="none">
            <div className="p-5 sm:p-6">
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Session fee</dt>
                  <dd className="font-medium text-ink">{amount}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">{VOCAB.Expert} keeps</dt>
                  <dd className="font-medium text-ink">{formatMoney(0, session.currency)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="flex items-center gap-1.5 text-muted">
                    <HeartHandshake className="size-3.5 text-coral" /> Donated to {ngo.name?.split(" ")[0] ?? "cause"}
                  </dt>
                  <dd className="font-medium text-ink">{amount}</dd>
                </div>
                <div className="flex justify-between border-t border-line pt-3 text-base">
                  <dt className="font-bold text-ink">Total</dt>
                  <dd className="font-bold text-ink">{amount}</dd>
                </div>
              </dl>

              <div className="mt-5 flex items-start gap-2.5 rounded-control border border-butter-ink/15 bg-butter p-3.5">
                <FlaskConical className="mt-0.5 size-4 shrink-0 text-butter-ink" />
                <p className="text-[13px] leading-relaxed text-butter-ink">
                  <span className="font-semibold">Demo checkout.</span> No card needed and no money moves. In production this step
                  is Stripe Connect, paying out straight to the NGO's account.
                </p>
              </div>

              {error && (
                <p className="mt-4 flex items-start gap-2 rounded-control bg-[#fdecec] px-3.5 py-3 text-[13px] font-medium text-danger" role="alert">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
                </p>
              )}

              <Button type="submit" size="lg" block className="mt-5" disabled={loading}>
                {loading ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> Processing…
                  </>
                ) : (
                  <>
                    <Lock className="size-4" /> Pay {amount}
                  </>
                )}
              </Button>
              <p className="mt-3 text-center text-xs text-muted">You'll get the video call link right after paying.</p>
            </div>
          </Card>
        </form>
      </div>
    </PageContainer>
  );
}

export default function SimulateCheckoutPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <SimulateCheckoutContent />
    </Suspense>
  );
}
