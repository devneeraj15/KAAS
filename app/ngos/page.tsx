"use client";

import { useEffect, useState } from "react";
import { HeartHandshake, Plus, ShieldCheck } from "lucide-react";
import { clientGetMentors, clientGetNgos } from "@/lib/client-db";
import { formatMoney } from "@/lib/format";
import { BRAND, VOCAB, COPY } from "@/lib/kaas-config";
import { Badge, ButtonLink, Card, EmptyState, PageLoader } from "@/components/ui";
import { PageContainer, PageHeader } from "@/components/layout/page";
import { CauseCard } from "@/components/kaas/cause-card";

export default function CausesPage() {
  const [mounted, setMounted] = useState(false);
  const [ngos, setNgos] = useState<any[]>([]);
  const [mentors, setMentors] = useState<any[]>([]);

  useEffect(() => {
    setMounted(true);
    setNgos(clientGetNgos());
    setMentors(clientGetMentors());
  }, []);

  if (!mounted) return <PageLoader />;

  const total = ngos.reduce((acc, n) => acc + (n.totalRaisedCents || 0), 0);
  const sorted = [...ngos].sort((a, b) => (b.totalRaisedCents || 0) - (a.totalRaisedCents || 0));

  return (
    <PageContainer>
      <PageHeader
        eyebrow={<Badge tone="mint">{BRAND.module} · Causes</Badge>}
        title="Verified causes"
        description={`Every NGO is checked for 80G, 12A and NGO Darpan registration before it can receive ${BRAND.module} funds. Money settles straight to the NGO, never through the ${VOCAB.expert}.`}
        actions={
          <ButtonLink href="/signup?as=ngo" variant="secondary">
            <Plus className="size-4" /> Register a cause
          </ButtonLink>
        }
      />

      <Card tone="cream" padding="sm" className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-full bg-coral-soft text-coral">
            <HeartHandshake className="size-5" />
          </span>
          <div>
            <p className="text-[13px] text-muted">Raised through {BRAND.module} so far</p>
            <p className="text-xl font-bold text-ink">{formatMoney(total, "inr")}</p>
          </div>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-muted">
          <ShieldCheck className="size-4 text-mint-ink" /> {ngos.length} verified causes · 80G tax receipts for donors
        </p>
      </Card>

      {sorted.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((ngo) => (
            <CauseCard key={ngo.id} ngo={ngo} creators={mentors.filter((m) => m.defaultNgoId === ngo.id)} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<HeartHandshake className="size-5" />}
          title="No causes registered yet"
          description={`Register a verified NGO so ${VOCAB.experts} can start pledging their sessions to it.`}
          action={<ButtonLink href="/signup?as=ngo">Register a cause</ButtonLink>}
        />
      )}
    </PageContainer>
  );
}
