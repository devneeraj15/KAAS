"use client";

import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, HeartHandshake, MessageSquareText, Video } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatMoney, formatSessionTime } from "@/lib/format";
import { Avatar, Badge, Button, buttonClasses, type BadgeTone } from "@/components/ui";

type SessionCardProps = {
  session: {
    id: string;
    scheduledAt: Date;
    status: "PENDING" | "PAID" | "COMPLETED";
    zoomLink: string | null;
    zoomStartUrl?: string | null;
    priceCents: number;
    currency: string;
    mentor?: { email: string; name?: string; serviceTitle?: string; durationMins?: number };
    mentee?: { email: string; name?: string; title?: string };
    ngo?: { name: string; logo?: string };
    notes?: string | null;
  };
  perspective: "mentor" | "mentee";
};

const STATUS: Record<SessionCardProps["session"]["status"], { label: string; tone: BadgeTone }> = {
  PAID: { label: "Confirmed", tone: "mint" },
  PENDING: { label: "Awaiting payment", tone: "butter" },
  COMPLETED: { label: "Completed", tone: "neutral" }
};

export function SessionCard({ session, perspective }: SessionCardProps) {
  const router = useRouter();

  const counterpart = perspective === "mentee" ? session.mentor : session.mentee;
  const counterpartName = counterpart?.name || counterpart?.email || "Unknown";
  const subtitle =
    perspective === "mentee" ? session.mentor?.serviceTitle || "1:1 mentorship call" : session.mentee?.title || "Audience member";
  const zoomHref = perspective === "mentor" ? session.zoomStartUrl || session.zoomLink : session.zoomLink;
  const status = STATUS[session.status];
  const d = session.scheduledAt;

  const handlePayClick = () => {
    router.push(`/checkout/simulate?sessionId=${session.id}`);
  };

  return (
    <article
      className={cn(
        "flex flex-col gap-4 rounded-card border border-line bg-canvas p-4 transition-[box-shadow,border-color] duration-300 ease-soft hover:border-line-strong hover:shadow-lift sm:flex-row sm:items-center sm:gap-5 sm:p-5",
        session.status === "COMPLETED" && "opacity-80"
      )}
    >
      {/* Date block + who */}
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <div
          className={cn(
            "flex w-14 shrink-0 flex-col items-center rounded-control py-2",
            session.status === "PENDING" ? "bg-butter text-butter-ink" : session.status === "PAID" ? "bg-coral-soft text-coral-ink" : "bg-cream-deep text-muted"
          )}
        >
          <span className="text-[10px] font-bold uppercase tracking-wide">{d.toLocaleDateString("en-IN", { month: "short" })}</span>
          <span className="text-xl font-bold leading-tight">{d.getDate()}</span>
          <span className="text-[10px] font-semibold">{d.toLocaleDateString("en-IN", { weekday: "short" })}</span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={status.tone} size="xs" dot>
              {status.label}
            </Badge>
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <Avatar name={counterpartName} size="xs" />
            <h3 className="truncate text-[15px] font-bold text-ink">{counterpartName}</h3>
          </div>
          <p className="mt-0.5 truncate text-[13px] text-muted">{subtitle}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" /> {formatSessionTime(d)}
            </span>
            {session.ngo && (
              <span className="inline-flex min-w-0 items-center gap-1">
                <HeartHandshake className="size-3.5 text-coral" />
                <span className="truncate">
                  {formatMoney(session.priceCents, session.currency)} to {session.ngo.name}
                </span>
              </span>
            )}
          </div>
          {session.notes && (
            <p className="mt-2 flex items-start gap-1.5 text-[13px] leading-relaxed text-ink-soft">
              <MessageSquareText className="mt-0.5 size-3.5 shrink-0 text-subtle" />
              <span className="line-clamp-2">{session.notes}</span>
            </p>
          )}
        </div>
      </div>

      {/* Action */}
      <div className="flex shrink-0 sm:w-44 sm:justify-end">
        {perspective === "mentee" && session.status === "PENDING" ? (
          <Button onClick={handlePayClick} size="sm" block className="sm:w-auto">
            Pay & confirm
          </Button>
        ) : session.status === "PAID" && zoomHref ? (
          <a href={zoomHref} target="_blank" rel="noreferrer" className={buttonClasses("secondary", "sm", "w-full sm:w-auto")}>
            <Video className="size-4" />
            {perspective === "mentor" ? "Start call" : "Join call"}
          </a>
        ) : session.status === "COMPLETED" ? (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-mint-ink">
            <CheckCircle2 className="size-4" /> Impact delivered
          </span>
        ) : (
          <span className="text-[13px] text-muted">Waiting on the booker</span>
        )}
      </div>
    </article>
  );
}
