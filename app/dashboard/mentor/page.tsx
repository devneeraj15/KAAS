"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, Check, Copy, ExternalLink, HeartHandshake, Link2, Sparkles, Trophy, Wallet } from "lucide-react";
import { clientGetAllSessions, clientGetNgo } from "@/lib/client-db";
import { getCurrentUserClient } from "@/lib/auth";
import { formatMoney } from "@/lib/format";
import { BRAND, VOCAB, COPY } from "@/lib/kaas-config";
import { Badge, ButtonLink, Card, EmptyState, PageLoader, Stat } from "@/components/ui";
import { PageContainer, PageHeader } from "@/components/layout/page";
import { SessionList } from "@/components/dashboard/session-list";
import { CauseLogo, Progress } from "@/components/kaas/bits";

export default function MentorDashboardPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [activeUser, setActiveUser] = useState<any>(null);
  const [sessions, setSessions] = useState<any[]>([]);
  const [ngo, setNgo] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMounted(true);
    const user = getCurrentUserClient();
    if (!user) {
      router.push("/signup");
      return;
    }

    if (user.role !== "MENTOR") {
      router.push("/dashboard/mentee");
      return;
    }

    setActiveUser(user);
    setSessions(clientGetAllSessions(user.id, "MENTOR"));
    setNgo(user.defaultNgoId ? clientGetNgo(user.defaultNgoId) : null);
  }, [router]);

  if (!mounted || !activeUser) return <PageLoader />;

  // Karma is awarded at ₹1 = 1 point when a booking is paid, so it doubles as "raised".
  const totalKarma = activeUser.karma_points || 0;
  const now = Date.now();
  const activeSessionsCount = sessions.filter((s) => s.status === "PAID" && s.scheduledAt.getTime() >= now).length;
  const pendingSessionsCount = sessions.filter((s) => s.status === "PENDING").length;
  const delivered = (activeUser.sessionsCompleted || 0) + sessions.filter((s) => s.status === "COMPLETED").length;
  const handle = activeUser.handle || activeUser.name?.toLowerCase().replace(/[^a-z0-9]/g, "") || "you";
  const profileUrl = BRAND.profileUrlBase ? `${BRAND.profileUrlBase}/${handle}` : null;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`https://${profileUrl ?? ""}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <PageContainer>
      <PageHeader
        eyebrow={<Badge tone="peach">{BRAND.module} · My impact</Badge>}
        title={`Welcome back, ${activeUser.name?.split(" ")[0] ?? VOCAB.expert}`}
        description="Your bookings, your karma, and the cause your sessions fund."
        actions={
          <ButtonLink href={`/book?id=${activeUser.id}`} variant="secondary">
            <ExternalLink className="size-4" /> View booking page
          </ButtonLink>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat label="Raised for causes" value={formatMoney(totalKarma * 100, "inr")} hint="Paid straight to your NGO" icon={<HeartHandshake className="size-4" />} iconTone="bg-coral-soft text-coral" />
        <Stat label="Karma points" value={totalKarma.toLocaleString("en-IN")} hint="1 point for every ₹1 raised" icon={<Trophy className="size-4" />} iconTone="bg-butter text-butter-ink" />
        <Stat label="Upcoming" value={activeSessionsCount} hint={`${pendingSessionsCount} awaiting payment`} icon={<CalendarCheck className="size-4" />} iconTone="bg-mint text-mint-ink" />
        <Stat label="Sessions delivered" value={delivered.toLocaleString("en-IN")} hint="All time" icon={<Sparkles className="size-4" />} iconTone="bg-lavender text-lavender-ink" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <SessionList
          sessions={sessions}
          perspective="mentor"
          emptyUpcoming={
            <EmptyState
              icon={<CalendarCheck className="size-5" />}
              title="No upcoming bookings yet"
              description="Share your booking page on LinkedIn or in your bio. Impact sessions tend to convert faster than paid ones."
              action={<ButtonLink href={`/book?id=${activeUser.id}`}>Preview my page</ButtonLink>}
            />
          }
          emptyPast={<EmptyState title="No past sessions yet" description="Completed sessions and the impact they made will show up here." />}
        />

        <aside className="space-y-4">
          <Card>
            <p className="text-[11px] font-bold uppercase tracking-wider text-subtle">Your cause</p>
            {ngo ? (
              <>
                <div className="mt-3 flex items-center gap-3">
                  <CauseLogo logo={ngo.logo} />
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-bold text-ink">{ngo.name}</p>
                    {ngo.category && <p className="text-xs text-muted">{ngo.category}</p>}
                  </div>
                </div>
                <div className="mt-4">
                  <div className="mb-1.5 flex justify-between text-xs text-muted">
                    <span>{formatMoney(ngo.totalRaisedCents || 0, "inr", { compact: true })} raised</span>
                    {ngo.goalCents ? <span>Goal {formatMoney(ngo.goalCents, "inr", { compact: true })}</span> : null}
                  </div>
                  <Progress value={ngo.totalRaisedCents || 0} max={ngo.goalCents || ngo.totalRaisedCents || 1} />
                  {totalKarma > 0 && ngo.totalRaisedCents > 0 && (
                    <p className="mt-2 text-xs text-muted">
                      You've funded <span className="font-semibold text-ink">{Math.min(100, Math.round(((totalKarma * 100) / ngo.totalRaisedCents) * 100))}%</span> of it.
                    </p>
                  )}
                </div>
              </>
            ) : (
              <p className="mt-2 text-sm text-muted">You haven't picked a cause yet.</p>
            )}
          </Card>

          <Card tone="cream">
            <div className="flex items-center gap-2">
              <Link2 className="size-4 text-coral" />
              <p className="text-sm font-bold text-ink">Share your impact page</p>
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
              Add the {BRAND.module} badge to your bio. {VOCAB.Attendees} can see where their booking money goes before they pay.
            </p>
            {profileUrl && (
            <div className="mt-3 flex items-center gap-2 rounded-full border border-line-strong bg-canvas py-1 pl-4 pr-1">
              <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-ink">{profileUrl}</span>
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex h-8 items-center gap-1.5 rounded-full bg-ink px-3 text-xs font-semibold text-white transition-colors hover:bg-ink-soft cursor-pointer"
              >
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            )}
          </Card>

          {pendingSessionsCount > 0 && (
            <Card padding="sm" className="flex items-center gap-3">
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-butter text-butter-ink">
                <Wallet className="size-4" />
              </span>
              <p className="text-[13px] text-muted">
                <span className="font-semibold text-ink">{pendingSessionsCount} booking{pendingSessionsCount > 1 ? "s" : ""}</span> waiting for the
                booker to pay. The slot stays held until they do.
              </p>
            </Card>
          )}
        </aside>
      </div>
    </PageContainer>
  );
}
