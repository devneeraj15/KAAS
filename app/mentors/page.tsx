"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import { clientGetMentors, clientGetNgos } from "@/lib/client-db";
import { cn } from "@/lib/cn";
import { BRAND, VOCAB, COPY } from "@/lib/kaas-config";
import { Badge, ButtonLink, EmptyState, Input, PageLoader } from "@/components/ui";
import { PageContainer, PageHeader } from "@/components/layout/page";
import { CreatorCard } from "@/components/kaas/creator-card";

export default function CreatorsPage() {
  const [mounted, setMounted] = useState(false);
  const [mentors, setMentors] = useState<any[]>([]);
  const [ngos, setNgos] = useState<any[]>([]);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string>("All");

  useEffect(() => {
    setMounted(true);
    setMentors(clientGetMentors());
    setNgos(clientGetNgos());
  }, []);

  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    mentors.forEach((m) => (m.tags || []).forEach((t: string) => counts.set(t, (counts.get(t) || 0) + 1)));
    return ["All", ...[...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t]) => t)];
  }, [mentors]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mentors.filter((m) => {
      const matchesTag = tag === "All" || (m.tags || []).includes(tag);
      const haystack = [m.name, m.title, m.bio, m.serviceTitle, ...(m.tags || [])].join(" ").toLowerCase();
      return matchesTag && (!q || haystack.includes(q));
    });
  }, [mentors, query, tag]);

  if (!mounted) return <PageLoader />;

  return (
    <PageContainer>
      <PageHeader
        eyebrow={<Badge tone="peach">{BRAND.module} · Impact {VOCAB.experts}</Badge>}
        title="Learn from the best. Fund what matters."
        description={`Every ${VOCAB.expert} here has pledged their session earnings to a verified cause. You get the same 1:1 call, and the cause gets 100% of what you pay.`}
      />

      <div className="sticky top-14 z-30 -mx-4 mb-6 border-b border-line bg-cream/90 px-4 pb-3 pt-1 backdrop-blur-md sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none lg:top-0">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by skill, role or name"
            className="rounded-full pl-10"
            aria-label={`Search ${VOCAB.experts}`}
          />
        </div>
        <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTag(t)}
              aria-pressed={tag === t}
              className={cn(
                "h-9 shrink-0 rounded-full border px-4 text-[13px] font-semibold transition-colors duration-200 cursor-pointer",
                tag === t ? "border-ink bg-ink text-white" : "border-line-strong bg-canvas text-ink hover:border-ink"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((m) => (
            <CreatorCard key={m.id} mentor={m} ngo={ngos.find((n) => n.id === m.defaultNgoId)} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Users className="size-5" />}
          title={mentors.length === 0 ? `No impact ${VOCAB.experts} yet` : `No ${VOCAB.experts} match that search`}
          description={
            mentors.length === 0
              ? `Be the first ${VOCAB.expert} to turn on ${BRAND.module} and pledge your sessions to a cause.`
              : "Try a different skill or clear the filters."
          }
          action={
            mentors.length === 0 ? (
              <ButtonLink href="/signup?as=creator">Enable {BRAND.module}</ButtonLink>
            ) : (
              <button
                type="button"
                className="text-sm font-semibold text-coral-ink cursor-pointer"
                onClick={() => {
                  setQuery("");
                  setTag("All");
                }}
              >
                Clear filters
              </button>
            )
          }
        />
      )}
    </PageContainer>
  );
}
