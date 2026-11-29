import Link from "next/link";
import { Clock, HeartHandshake } from "lucide-react";
import { Avatar, Badge, ButtonLink, Card } from "@/components/ui";
import { formatMoney } from "@/lib/format";
import { Rating, Verified } from "./bits";

interface CreatorCardProps {
  mentor: any;
  ngo?: any;
}

export function CreatorCard({ mentor, ngo }: CreatorCardProps) {
  const bookHref = `/book?id=${mentor.id}`;
  return (
    <Card interactive padding="none" className="flex flex-col overflow-hidden">
      <Link href={bookHref} className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3.5">
          <Avatar name={mentor.name} src={mentor.avatar_url} size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <h3 className="truncate text-base font-bold text-ink">{mentor.name}</h3>
              <Verified />
            </div>
            <p className="truncate text-[13px] text-muted">{mentor.title || "Mentor"}</p>
            <Rating rating={mentor.rating} reviews={mentor.reviewsCount} className="mt-1" />
          </div>
        </div>

        {mentor.tags?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {mentor.tags.slice(0, 3).map((tag: string) => (
              <Badge key={tag} tone="neutral" className="font-medium">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        <div className="mt-4 rounded-control border border-line bg-cream px-3.5 py-3">
          <p className="text-sm font-semibold text-ink">{mentor.serviceTitle || "1:1 mentorship call"}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
            <Clock className="size-3.5" /> {mentor.durationMins ?? 60} min video call
          </p>
        </div>

        {ngo && (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
            <HeartHandshake className="size-3.5 shrink-0 text-coral" />
            <span className="truncate">
              100% goes to <span className="font-semibold text-ink">{ngo.name}</span>
            </span>
          </p>
        )}
      </Link>

      <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3.5">
        <p className="text-lg font-bold text-ink">{formatMoney(mentor.priceCents, "inr")}</p>
        <ButtonLink href={bookHref} size="sm">
          Book now
        </ButtonLink>
      </div>
    </Card>
  );
}
