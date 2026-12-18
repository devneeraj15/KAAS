"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, CalendarClock, Check, Copy, HeartHandshake, PartyPopper, Wallet, X } from "lucide-react";
import { clientGetAllSessions } from "@/lib/client-db";
import { getCurrentUserClient } from "@/lib/auth";
import { formatMoney, formatSessionDate, formatSessionTime } from "@/lib/format";
import { BRAND, VOCAB } from "@/lib/kaas-config";
import { loadDemoImpact } from "@/lib/demo-core";
import { Badge, Button, ButtonLink, EmptyState, PageLoader, Stat } from "@/components/ui";
import { PageContainer, PageHeader } from "@/components/layout/page";
import { SessionList } from "@/components/dashboard/session-list";

export default function MenteeDashboardPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [activeUser, setActiveUser] = useState<any>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [justBooked, setJustBooked] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMounted(true);
    const user = getCurrentUserClient();
    if (!user) {
      router.push("/signup");
      return;
    }
    if (user.role === "MENTOR") {
      router.replace("/dashboard/mentor");
      return;
    }
    setActiveUser(user);
    const all = clientGetAllSessions(user.id, "MENTEE");
    setSessions(all);

    // Success banner after the simulated checkout redirect
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "success") {
      setJustBooked(all.find((s) => s.id === params.get("session")) ?? null);
    }
  }, [router]);

  if (!mounted || !activeUser) return <PageLoader />;

  const fundedCents = sessions.filter((s) => s.status === "PAID" || s.status === "COMPLETED").reduce((sum, s) => sum + s.priceCents, 0);
  const upcomingCount = sessions.filter((s) => s.status === "PAID" && s.scheduledAt.getTime() >= Date.now()).length;
  const pendingCount = sessions.filter((s) => s.status === "PENDING").length;
  const causes = new Set(sessions.filter((s) => s.status !== "PENDING").map((s) => s.ngoId)).size;

  const impact = justBooked ? loadDemoImpact(justBooked.id) : null;
  const shareText = impact
    ? impact.cards.attendee.shareText
    : justBooked
      ? `I just booked a session with ${justBooked.mentor?.name}${BRAND.platformName ? ` on ${BRAND.platformName}` : ""} through ${BRAND.moduleLong}, and 100% of it (${formatMoney(justBooked.priceCents, justBooked.currency)}) goes to ${justBooked.ngo?.name}. Learning + impact 🙌`
      : "";

  const copyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <PageContainer>
      {justBooked && (
        <div className="relative mb-6 overflow-hidden rounded-card-lg border border-mint-ink/15 bg-mint p-5 sm:p-6 animate-pop-in">
          <button
            type="button"
            onClick={() => {
              setJustBooked(null);
              router.replace("/dashboard/mentee");
            }}
            className="absolute right-3 top-3 inline-flex size-8 items-center justify-center rounded-full text-mint-ink/70 hover:bg-white/50 hover:text-mint-ink cursor-pointer"
            aria-label="Dismiss"
          >
            <X className="size-4" />
          </button>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-mint-ink">
              <PartyPopper className="size-6" />
            </span>
            <div className="flex-1 pr-6">
              <p className="text-lg font-bold text-ink">You're booked with {justBooked.mentor?.name}!</p>
              <p className="mt-0.5 text-sm text-ink-soft">
                {formatSessionDate(justBooked.scheduledAt)}, {formatSessionTime(justBooked.scheduledAt)}.{" "}
                <span className="font-semibold">{formatMoney(justBooked.priceCents, justBooked.currency)}</span> is on its way to{" "}
                {justBooked.ngo?.name}.
              </p>
            </div>
            <Button variant="primary" size="sm" onClick={copyShare}>
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? "Copied" : "Copy share post"}
            </Button>
          </div>
        </div>
      )}

      <PageHeader
        eyebrow={<Badge tone="peach">{BRAND.module} · My bookings</Badge>}
        title={`Hi ${activeUser.name?.split(" ")[0] ?? "there"} 👋`}
        description="Your sessions, and the causes they're funding."
        actions={<ButtonLink href="/mentors">Book a session</ButtonLink>}
      />

      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat label="Impact funded" value={formatMoney(fundedCents, "inr")} icon={<HeartHandshake className="size-4" />} iconTone="bg-coral-soft text-coral" />
        <Stat label="Upcoming" value={upcomingCount} icon={<CalendarCheck className="size-4" />} iconTone="bg-mint text-mint-ink" />
        <Stat label="Awaiting payment" value={pendingCount} icon={<Wallet className="size-4" />} iconTone="bg-butter text-butter-ink" />
        <Stat label="Causes backed" value={causes} icon={<CalendarClock className="size-4" />} iconTone="bg-lavender text-lavender-ink" />
      </div>

      <SessionList
        sessions={sessions}
        perspective="mentee"
        emptyUpcoming={
          <EmptyState
            icon={<CalendarCheck className="size-5" />}
            title="No upcoming sessions"
            description={`Book a 1:1 with an impact ${VOCAB.expert}. You get their advice, and a cause gets 100% of the fee.`}
            action={<ButtonLink href="/mentors">Browse {VOCAB.experts}</ButtonLink>}
          />
        }
        emptyPast={<EmptyState title="No past sessions yet" description="Sessions you've finished will show up here with the impact they made." />}
      />
    </PageContainer>
  );
}
