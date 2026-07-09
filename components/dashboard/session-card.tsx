"use client";

import { useRouter } from "next/navigation";
import { CalendarDays, CircleDollarSign, ExternalLink, HeartHandshake, Video, MessageSquare } from "lucide-react";

type SessionCardProps = {
  session: {
    id: string;
    scheduledAt: Date;
    status: "PENDING" | "PAID" | "COMPLETED";
    zoomLink: string | null;
    zoomStartUrl?: string | null;
    priceCents: number;
    currency: string;
    mentor?: { email: string; name?: string };
    mentee?: { email: string; name?: string };
    ngo: { name: string; logo?: string };
    notes?: string | null;
  };
  perspective: "mentor" | "mentee";
};

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  }).format(date);
}

function formatMoney(cents: number, currency: string): string {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: currency.toUpperCase()
  }).format(cents / 100);
}

export function SessionCard({ session, perspective }: SessionCardProps) {
  const router = useRouter();

  const counterpartName = perspective === "mentee" 
    ? (session.mentor?.name || session.mentor?.email) 
    : (session.mentee?.name || session.mentee?.email);

  const counterpartRole = perspective === "mentee" ? "Mentor" : "Mentee";
  const zoomHref = perspective === "mentor" ? (session.zoomStartUrl || session.zoomLink) : session.zoomLink;

  const handlePayClick = (e: React.MouseEvent) => {
    e.preventDefault();
    router.push(`/checkout/simulate?sessionId=${session.id}`);
  };

  return (
    <article className="flex flex-col justify-between gap-5 rounded-2xl glass-panel glass-panel-hover p-6 relative overflow-hidden group">
      {/* Background radial highlight */}
      <div className="absolute top-0 right-0 h-24 w-24 bg-gradient-to-br from-violet-600/5 to-rose-500/5 rounded-full blur-xl group-hover:scale-150 transition-transform duration-300 pointer-events-none" />

      <div className="space-y-4">
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
              {counterpartRole}
            </span>
            <h2 className="mt-1 text-lg font-bold text-white leading-tight">
              {counterpartName || "Karma Member"}
            </h2>
          </div>
          
          {/* Status Badge */}
          <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider ${
            session.status === "PAID"
              ? "border-emerald-500/30 bg-emerald-950/30 text-emerald-400"
              : session.status === "PENDING"
              ? "border-amber-500/30 bg-amber-950/30 text-amber-400"
              : "border-purple-500/30 bg-purple-950/30 text-purple-400"
          }`}>
            {session.status}
          </span>
        </div>

        {/* Metadata Details */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-zinc-900/80 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 text-violet-400" />
            <span>{formatDate(new Date(session.scheduledAt))}</span>
          </div>
          <div className="flex items-center gap-2">
            <HeartHandshake className="size-4 text-rose-500" />
            <span className="truncate">{session.ngo.logo || "🎓"} {session.ngo.name}</span>
          </div>
          <div className="flex items-center gap-2 font-mono">
            <CircleDollarSign className="size-4 text-amber-500" />
            <span>{formatMoney(session.priceCents, session.currency)}</span>
          </div>
        </div>

        {/* Notes (If present) */}
        {session.notes && (
          <div className="rounded-xl border border-zinc-900 bg-zinc-950/50 p-3.5 flex items-start gap-2.5">
            <MessageSquare className="size-4 text-zinc-500 shrink-0 mt-0.5" />
            <p className="text-xs text-zinc-400 leading-normal italic">
              &ldquo;{session.notes}&rdquo;
            </p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="pt-3 flex flex-wrap gap-2.5 relative z-10">
        {perspective === "mentee" && session.status === "PENDING" ? (
          <button
            onClick={handlePayClick}
            className="w-full sm:w-auto inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-white px-4 text-xs font-bold text-zinc-950 shadow hover:bg-zinc-100 active:scale-[0.98] transition cursor-pointer"
          >
            <CircleDollarSign className="size-3.5" />
            Donate & Confirm Book
          </button>
        ) : null}

        {session.status === "PAID" && zoomHref ? (
          <a
            href={zoomHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-zinc-900 border border-zinc-800 px-4 text-xs font-bold text-zinc-200 hover:text-white hover:bg-zinc-800 active:scale-[0.98] transition animate-pulse"
          >
            <Video className="size-3.5 text-violet-400" />
            {perspective === "mentor" ? "Start Zoom (Host)" : "Join Zoom"}
            <ExternalLink className="size-3" />
          </a>
        ) : null}
      </div>
    </article>
  );
}
