"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  HeartHandshake,
  Megaphone,
  Repeat2,
  Share2,
  Sparkles,
  TrendingUp,
  UserPlus
} from "lucide-react";
import { clientGetMentors, clientGetNgos } from "@/lib/client-db";
import { BRAND } from "@/lib/brand";
import { formatMoney, formatNumber } from "@/lib/format";
import { Avatar, Badge, Button, ButtonLink, Card, PageLoader, Stat } from "@/components/ui";
import { PageContainer } from "@/components/layout/page";
import { useViewer } from "@/components/layout/app-shell";
import { CreatorCard } from "@/components/kaas/creator-card";
import { CauseLogo, Progress, Rating, Verified } from "@/components/kaas/bits";

export default function OverviewPage() {
  const [mounted, setMounted] = useState(false);
  const [mentors, setMentors] = useState<any[]>([]);
  const [ngos, setNgos] = useState<any[]>([]);
  const { switchRole } = useViewer();

  useEffect(() => {
    setMounted(true);
    setMentors(clientGetMentors());
    setNgos(clientGetNgos());
  }, []);

  if (!mounted) return <PageLoader />;

  const ngoById = (id?: string) => ngos.find((n) => n.id === id);
  const totalRaised = ngos.reduce((acc, n) => acc + (n.totalRaisedCents || 0), 0);
  const totalSessions = mentors.reduce((acc, m) => acc + (m.sessionsCompleted || 0), 0);
  const featured = [...mentors].sort((a, b) => (b.reviewsCount || 0) - (a.reviewsCount || 0)).slice(0, 3);
  const hero = mentors[0];
  const heroNgo = ngoById(hero?.defaultNgoId);

  return (
    <PageContainer>
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden rounded-card-lg border border-line bg-canvas">
        <div className="pointer-events-none absolute -right-24 -top-24 size-[420px] rounded-full bg-peach/70 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-32 right-40 size-[300px] rounded-full bg-butter/60 blur-3xl" aria-hidden />

        <div className="relative grid grid-cols-1 gap-10 p-6 sm:p-10 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] xl:items-center xl:gap-12 xl:p-12">
          <div>
            <Badge tone="coral" className="gap-1.5">
              <Sparkles className="size-3" /> New on {BRAND.host}
            </Badge>
            <h1 className="mt-5 text-[34px] font-extrabold leading-[1.08] tracking-tightest text-ink sm:text-5xl">
              Turn every session into <span className="text-coral">social impact</span>.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-muted sm:text-[17px]">
              {BRAND.module} lets creators send their session earnings to a verified cause in one tap. Followers book the same
              1:1 calls they already love, and every booking becomes public impact they can share.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/mentors" size="lg">
                Explore impact creators <ArrowRight className="size-4" />
              </ButtonLink>
              <ButtonLink href="/signup?as=creator" variant="secondary" size="lg">
                Enable {BRAND.module} on my page
              </ButtonLink>
            </div>
            <div className="mt-7 flex items-center gap-3">
              <div className="flex">
                {mentors.slice(0, 4).map((m, i) => (
                  <Avatar key={m.id} name={m.name} size="sm" ring className={i > 0 ? "-ml-2.5" : ""} />
                ))}
              </div>
              <p className="text-[13px] leading-snug text-muted">
                <span className="font-semibold text-ink">{mentors.length} creators</span> have already raised{" "}
                <span className="font-semibold text-ink">{formatMoney(totalRaised, "inr", { compact: true })}</span>
              </p>
            </div>
          </div>

          {/* Product preview: a creator's booking card with the KAAS layer */}
          {hero && (
            <div className="relative mx-auto w-full max-w-sm">
              <div className="absolute -top-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-canvas px-3 py-2 text-xs font-semibold text-ink shadow-lift">
                <span className="size-2 rounded-full bg-success" /> {formatMoney(hero.priceCents, "inr")} sent to {heroNgo?.name?.split(" ")[0] ?? "cause"}
              </div>
              <Card padding="none" className="overflow-hidden shadow-pop">
                <div className="h-20 bg-gradient-to-br from-peach via-butter to-mint" />
                <div className="-mt-9 px-5 pb-5">
                  <Avatar name={hero.name} size="lg" ring />
                  <div className="mt-2 flex items-center gap-1">
                    <p className="text-[17px] font-bold text-ink">{hero.name}</p>
                    <Verified />
                  </div>
                  <p className="text-[13px] text-muted">{hero.title}</p>
                  <Rating rating={hero.rating} reviews={hero.reviewsCount} className="mt-1" />

                  <div className="mt-4 rounded-control border border-line p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-ink">{hero.serviceTitle}</p>
                        <p className="text-xs text-muted">{hero.durationMins} min · Video call</p>
                      </div>
                      <p className="text-sm font-bold text-ink">{formatMoney(hero.priceCents, "inr")}</p>
                    </div>
                    {heroNgo && (
                      <div className="mt-3 flex items-center gap-2 rounded-[10px] bg-coral-soft px-2.5 py-2">
                        <HeartHandshake className="size-4 shrink-0 text-coral" />
                        <p className="text-xs font-medium text-coral-ink">
                          100% of this booking funds <span className="font-bold">{heroNgo.name}</span>
                        </p>
                      </div>
                    )}
                  </div>
                  <ButtonLink href={`/book?id=${hero.id}`} block className="mt-4">
                    Book a session
                  </ButtonLink>
                </div>
              </Card>
            </div>
          )}
        </div>
      </section>

      {/* ---------------- Live impact ---------------- */}
      <section className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat label="Raised for causes" value={formatMoney(totalRaised, "inr", { compact: true })} hint="Settled straight to NGOs" icon={<HeartHandshake className="size-4" />} iconTone="bg-coral-soft text-coral" />
        <Stat label="Impact sessions" value={formatNumber(totalSessions)} hint="Across all creators" icon={<CalendarCheck className="size-4" />} iconTone="bg-mint text-mint-ink" />
        <Stat label="Impact creators" value={mentors.length} hint="Mentors, coaches, experts" icon={<UserPlus className="size-4" />} iconTone="bg-lavender text-lavender-ink" />
        <Stat label="Verified causes" value={ngos.length} hint="80G and 12A checked" icon={<BadgeCheck className="size-4" />} iconTone="bg-sky text-sky-ink" />
      </section>

      {/* ---------------- How it works ---------------- */}
      <section className="mt-14">
        <SectionHeading eyebrow="How it works" title="Same booking flow, now with purpose" />
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: HeartHandshake,
              tone: "bg-peach text-peach-ink",
              title: "Creator picks a cause",
              body: "Turn on KAAS for any service and choose a verified NGO. Your page gets an impact badge right away."
            },
            {
              icon: CalendarCheck,
              tone: "bg-mint text-mint-ink",
              title: "Audience books as usual",
              body: "Same slots, same checkout, same video call. Bookers can see exactly where their money goes."
            },
            {
              icon: Share2,
              tone: "bg-lavender text-lavender-ink",
              title: "Impact gets paid out and shared",
              body: "Funds settle straight to the NGO. Both sides get a shareable impact card for LinkedIn, X and Instagram."
            }
          ].map((step, i) => (
            <Card key={step.title} className="relative">
              <span className="absolute right-5 top-5 text-[13px] font-bold text-line-strong">0{i + 1}</span>
              <span className={`inline-flex size-11 items-center justify-center rounded-full ${step.tone}`}>
                <step.icon className="size-5" />
              </span>
              <h3 className="mt-4 text-[17px] font-bold text-ink">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* ---------------- Featured creators ---------------- */}
      <section className="mt-14">
        <SectionHeading
          eyebrow="Impact creators"
          title="Book a session, fund a cause"
          action={
            <Link href="/mentors" className="inline-flex items-center gap-1 text-sm font-semibold text-ink hover:text-coral-ink transition-colors">
              View all <ArrowRight className="size-4" />
            </Link>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {featured.map((m) => (
            <CreatorCard key={m.id} mentor={m} ngo={ngoById(m.defaultNgoId)} />
          ))}
        </div>
      </section>

      {/* ---------------- Why this is good for the platform ---------------- */}
      <section className="mt-14">
        <SectionHeading eyebrow={`Why ${BRAND.module} on ${BRAND.host}`} title="Built to grow the creator economy" />
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: TrendingUp,
              tone: "bg-butter text-butter-ink",
              title: "Higher booking conversion",
              body: "An impact badge gives followers a reason to book now and makes premium pricing easier to accept."
            },
            {
              icon: UserPlus,
              tone: "bg-sky text-sky-ink",
              title: "New creator supply",
              body: "Senior experts who would never charge for their time will mentor when it funds a cause."
            },
            {
              icon: Megaphone,
              tone: "bg-peach text-peach-ink",
              title: "Built-in distribution",
              body: "Every booking makes a shareable impact card, so creators and their audiences become organic marketing."
            }
          ].map((v) => (
            <Card key={v.title} tone="cream">
              <span className={`inline-flex size-10 items-center justify-center rounded-full ${v.tone}`}>
                <v.icon className="size-[18px]" />
              </span>
              <h3 className="mt-4 text-base font-bold text-ink">{v.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{v.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* ---------------- Causes ---------------- */}
      <section className="mt-14">
        <SectionHeading
          eyebrow="Causes"
          title="Where the money goes"
          action={
            <Link href="/ngos" className="inline-flex items-center gap-1 text-sm font-semibold text-ink hover:text-coral-ink transition-colors">
              All causes <ArrowRight className="size-4" />
            </Link>
          }
        />
        <Card padding="none" className="divide-y divide-line">
          {[...ngos]
            .sort((a, b) => (b.totalRaisedCents || 0) - (a.totalRaisedCents || 0))
            .slice(0, 4)
            .map((n) => (
              <div key={n.id} className="flex items-center gap-4 px-5 py-4">
                <CauseLogo logo={n.logo} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate text-sm font-semibold text-ink">{n.name}</p>
                    <p className="shrink-0 text-sm font-bold text-ink">{formatMoney(n.totalRaisedCents || 0, "inr", { compact: true })}</p>
                  </div>
                  <Progress value={n.totalRaisedCents || 0} max={n.goalCents || n.totalRaisedCents || 1} className="mt-2 h-1.5" />
                </div>
              </div>
            ))}
        </Card>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="mt-14 overflow-hidden rounded-card-lg bg-ink px-6 py-10 text-center sm:px-10 sm:py-14">
        <Repeat2 className="mx-auto size-8 text-coral" />
        <h2 className="mx-auto mt-4 max-w-xl text-2xl font-bold text-white sm:text-[32px] sm:leading-tight">
          Your expertise already helps people. Now it can fund a cause too.
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/65">
          Turn on {BRAND.module} for any existing service in under a minute. No new tools for your audience to learn.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/signup?as=creator" variant="coral" size="lg">
            Enable {BRAND.module}
          </ButtonLink>
          <Button size="lg" onClick={() => switchRole("MENTOR")} className="bg-white/10 hover:bg-white/15">
            See the creator dashboard
          </Button>
        </div>
      </section>
    </PageContainer>
  );
}

function SectionHeading({ eyebrow, title, action }: { eyebrow: string; title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-coral-ink">{eyebrow}</p>
        <h2 className="mt-1.5 text-[22px] font-bold text-ink sm:text-[26px]">{title}</h2>
      </div>
      {action}
    </div>
  );
}
