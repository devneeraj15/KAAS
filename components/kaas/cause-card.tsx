import { VOCAB } from "@/lib/kaas-config";
import { MapPin, ShieldCheck, Users } from "lucide-react";
import { Avatar, Badge, Card, tintFor } from "@/components/ui";
import { formatMoney, formatNumber } from "@/lib/format";
import { CauseLogo, Progress } from "./bits";

interface CauseCardProps {
  ngo: any;
  creators?: any[];
}

export function CauseCard({ ngo, creators = [] }: CauseCardProps) {
  const goal = ngo.goalCents || 0;
  return (
    <Card interactive className="flex flex-col">
      <div className="flex items-start justify-between gap-3">
        <CauseLogo logo={ngo.logo} />
        {ngo.category && <Badge tone={tintFor(ngo.category)}>{ngo.category}</Badge>}
      </div>

      <h3 className="mt-4 text-[17px] font-bold leading-snug text-ink">{ngo.name}</h3>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
        {ngo.city && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" /> {ngo.city}
          </span>
        )}
        <span className="inline-flex items-center gap-1 text-mint-ink">
          <ShieldCheck className="size-3.5" /> 80G verified
        </span>
      </div>
      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">{ngo.description}</p>

      <div className="mt-5">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <p className="text-base font-bold text-ink">{formatMoney(ngo.totalRaisedCents || 0, "inr")}</p>
          {goal > 0 && <p className="text-xs text-muted">of {formatMoney(goal, "inr", { compact: true })} goal</p>}
        </div>
        <Progress value={ngo.totalRaisedCents || 0} max={goal || ngo.totalRaisedCents || 1} />
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
        <div className="flex items-center">
          {creators.slice(0, 3).map((c, i) => (
            <Avatar key={c.id} name={c.name} size="xs" ring className={i > 0 ? "-ml-2" : ""} />
          ))}
          <span className="ml-2 text-xs text-muted">
            {creators.length > 0 ? `${creators.length} ${creators.length > 1 ? VOCAB.experts : VOCAB.expert}` : `Be the first ${VOCAB.expert}`}
          </span>
        </div>
        {ngo.supportersCount ? (
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <Users className="size-3.5" /> {formatNumber(ngo.supportersCount)} backers
          </span>
        ) : null}
      </div>
    </Card>
  );
}
