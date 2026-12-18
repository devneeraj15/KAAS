"use client";

import { VOCAB } from "@/lib/kaas-config";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, CalendarDays, Check, Clock, HeartHandshake, Lock, MapPin, ShieldCheck, Video } from "lucide-react";
import { clientCreateSession, clientGetMentor, clientGetNgos } from "@/lib/client-db";
import { getCurrentUserClient, setMockRoleClient } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import { Avatar, Badge, Button, ButtonLink, Card, EmptyState, Field, PageLoader, Textarea } from "@/components/ui";
import { PageContainer } from "@/components/layout/page";
import { useViewer } from "@/components/layout/app-shell";
import { CauseLogo, Rating, Verified } from "@/components/kaas/bits";

interface BookMentorClientPageProps {
  mentorId: string;
}

/** Slots are offered in IST, which is where the demo audience is. */
const TIME_SLOTS = [
  { value: "10:00", label: "10:00 AM" },
  { value: "13:00", label: "1:00 PM" },
  { value: "18:00", label: "6:00 PM" },
  { value: "20:00", label: "8:00 PM" }
];

function localDateValue(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function BookMentorClientPage({ mentorId }: BookMentorClientPageProps) {
  const router = useRouter();
  const viewer = useViewer();

  const [mounted, setMounted] = useState(false);
  const [mentor, setMentor] = useState<any>(null);
  const [ngos, setNgos] = useState<any[]>([]);
  const [activeUser, setActiveUser] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [selectedNgoId, setSelectedNgoId] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    setMounted(true);
    const m = clientGetMentor(mentorId);
    setMentor(m);

    const loadedNgos = clientGetNgos();
    setNgos(loadedNgos);
    setActiveUser(getCurrentUserClient());

    if (m && loadedNgos.length > 0) {
      // Default to mentor default NGO or the first NGO in the list
      setSelectedNgoId(m.defaultNgoId || loadedNgos[0].id);
    }
  }, [mentorId]);

  const dateOptions = useMemo(() => {
    const out = [];
    for (let i = 1; i <= 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      out.push({
        value: localDateValue(d),
        weekday: d.toLocaleDateString("en-IN", { weekday: "short" }),
        day: d.getDate(),
        month: d.toLocaleDateString("en-IN", { month: "short" })
      });
    }
    return out;
  }, []);

  if (!mounted) return <PageLoader />;

  if (!mentor) {
    return (
      <PageContainer className="max-w-xl">
        <EmptyState
          title={`This ${VOCAB.expert} isn't available`}
          description="The profile you're trying to book doesn't exist, or they've turned off impact bookings."
          action={<ButtonLink href="/mentors">Browse impact {VOCAB.experts}</ButtonLink>}
        />
      </PageContainer>
    );
  }

  const selectedNgo = ngos.find((n) => n.id === selectedNgoId);
  const isAudience = activeUser?.role === "MENTEE";
  const price = formatMoney(mentor.priceCents, "inr");
  const ready = Boolean(selectedDate && selectedSlot && selectedNgoId);

  const switchToAudience = () => {
    setMockRoleClient("MENTEE");
    setActiveUser(getCurrentUserClient());
    viewer.refresh();
    setError(null);
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!activeUser) {
      setError("You need to be signed in to book a session.");
      return;
    }

    if (activeUser.role !== "MENTEE") {
      setError(`${VOCAB.Experts} can't book sessions. Switch to the ${VOCAB.attendee} view to book.`);
      return;
    }

    if (!selectedDate || !selectedSlot || !selectedNgoId) {
      setError("Pick a date, a time and a cause to continue.");
      return;
    }

    try {
      setSubmitting(true);
      // Combine date and slot time (IST)
      const scheduledAt = new Date(`${selectedDate}T${selectedSlot}:00+05:30`);

      // Create session in local storage client database
      const newSession = clientCreateSession({
        mentorId: mentor.id,
        menteeId: activeUser.id,
        ngoId: selectedNgoId,
        scheduledAt,
        priceCents: mentor.priceCents,
        currency: "inr",
        notes
      });

      // Redirect to client-side checkout simulator
      router.push(`/checkout/simulate?sessionId=${newSession.id}`);
    } catch (err: any) {
      setSubmitting(false);
      setError(err.message || "Couldn't create the booking.");
    }
  };

  return (
    <PageContainer className="pb-40 lg:pb-10">
      <Link href="/mentors" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-ink">
        <ArrowLeft className="size-4" /> All {VOCAB.experts}
      </Link>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_420px] xl:items-start">
        {/* ---------------- Profile ---------------- */}
        <div className="space-y-4">
          <Card padding="none" className="overflow-hidden">
            <div className="h-24 bg-gradient-to-br from-peach via-butter to-mint sm:h-28" />
            <div className="-mt-12 px-5 pb-6 sm:px-7">
              <Avatar name={mentor.name} src={mentor.avatar_url} size="xl" ring />
              <div className="mt-3 flex items-center gap-1.5">
                <h1 className="text-2xl font-bold text-ink">{mentor.name}</h1>
                <Verified className="size-5" />
              </div>
              <p className="text-[15px] text-muted">{mentor.title || "Mentor"}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                <Rating rating={mentor.rating} reviews={mentor.reviewsCount} />
                {mentor.location && (
                  <span className="inline-flex items-center gap-1 text-[13px] text-muted">
                    <MapPin className="size-3.5" /> {mentor.location}
                  </span>
                )}
                {mentor.sessionsCompleted ? <span className="text-[13px] text-muted">{mentor.sessionsCompleted}+ sessions</span> : null}
              </div>
              {mentor.bio && <p className="mt-4 text-[15px] leading-relaxed text-ink-soft">{mentor.bio}</p>}
              {mentor.tags?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {mentor.tags.map((t: string) => (
                    <Badge key={t} className="font-medium">
                      {t}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </Card>

          <Card tone="cream" className="flex gap-4">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-coral-soft text-coral">
              <HeartHandshake className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">This is a KAAS impact session</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {mentor.name.split(" ")[0]} doesn't keep any of the fee. 100% of the {price} you pay goes to the cause you pick,
                and you get an 80G tax receipt from the NGO.
              </p>
            </div>
          </Card>
        </div>

        {/* ---------------- Booking card ---------------- */}
        <form onSubmit={handleBookingSubmit} className="xl:sticky xl:top-6">
          <Card padding="none">
            <div className="border-b border-line p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[17px] font-bold text-ink">{mentor.serviceTitle || "1:1 mentorship call"}</p>
                  <p className="mt-1 flex items-center gap-3 text-[13px] text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3.5" /> {mentor.durationMins ?? 60} mins
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Video className="size-3.5" /> Video call
                    </span>
                  </p>
                </div>
                <p className="text-xl font-bold text-ink">{price}</p>
              </div>
            </div>

            <div className="space-y-6 p-5 sm:p-6">
              {!isAudience && (
                <div className="flex flex-col gap-3 rounded-control border border-butter-ink/20 bg-butter p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[13px] font-medium text-butter-ink">You're viewing as {VOCAB.expert === "expert" ? "an" : "a"} {VOCAB.expert}. Switch to the {VOCAB.attendee} view to book.</p>
                  <Button size="sm" variant="secondary" onClick={switchToAudience}>
                    View as {VOCAB.attendee}
                  </Button>
                </div>
              )}

              {/* Date */}
              <fieldset className="min-w-0">
                <legend className="mb-2.5 flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                  <CalendarDays className="size-4 text-subtle" /> Pick a date
                </legend>
                <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:-mx-6 sm:px-6">
                  {dateOptions.map((d) => {
                    const active = selectedDate === d.value;
                    return (
                      <button
                        key={d.value}
                        type="button"
                        onClick={() => setSelectedDate(d.value)}
                        aria-pressed={active}
                        className={cn(
                          "flex w-[64px] shrink-0 flex-col items-center rounded-control border py-2.5 transition-[background-color,border-color,color,transform] duration-200 ease-soft cursor-pointer",
                          active ? "border-ink bg-ink text-white" : "border-line-strong bg-canvas text-ink hover:-translate-y-0.5 hover:border-ink"
                        )}
                      >
                        <span className={cn("text-[11px] font-semibold uppercase", active ? "text-white/70" : "text-muted")}>{d.weekday}</span>
                        <span className="text-lg font-bold leading-tight">{d.day}</span>
                        <span className={cn("text-[11px]", active ? "text-white/70" : "text-muted")}>{d.month}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Time */}
              <fieldset className="min-w-0">
                <legend className="mb-2.5 flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                  <Clock className="size-4 text-subtle" /> Pick a time <span className="font-normal text-subtle">(IST)</span>
                </legend>
                <div className="grid grid-cols-2 gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const active = selectedSlot === slot.value;
                    return (
                      <button
                        key={slot.value}
                        type="button"
                        onClick={() => setSelectedSlot(slot.value)}
                        aria-pressed={active}
                        className={cn(
                          "h-11 rounded-control border text-sm font-semibold transition-colors duration-200 cursor-pointer",
                          active ? "border-ink bg-ink text-white" : "border-line-strong bg-canvas text-ink hover:border-ink"
                        )}
                      >
                        {slot.label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Cause */}
              <fieldset className="min-w-0">
                <legend className="mb-2.5 flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                  <HeartHandshake className="size-4 text-subtle" /> Your booking supports
                </legend>
                <div className="space-y-2" role="radiogroup">
                  {ngos.map((ngo) => {
                    const active = selectedNgoId === ngo.id;
                    const isDefault = ngo.id === mentor.defaultNgoId;
                    return (
                      <button
                        key={ngo.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setSelectedNgoId(ngo.id)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-control border p-3 text-left transition-[border-color,background-color,box-shadow] duration-200 cursor-pointer",
                          active ? "border-coral bg-coral-soft/50 shadow-focus" : "border-line bg-canvas hover:border-line-strong"
                        )}
                      >
                        <CauseLogo logo={ngo.logo} size="sm" />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <span className="truncate text-sm font-semibold text-ink">{ngo.name}</span>
                            {isDefault && (
                              <Badge tone="peach" size="xs">
                                {VOCAB.Expert}'s pick
                              </Badge>
                            )}
                          </span>
                          {ngo.category && <span className="block text-xs text-muted">{ngo.category}</span>}
                        </span>
                        <span
                          className={cn(
                            "inline-flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                            active ? "border-coral bg-coral text-white" : "border-line-strong"
                          )}
                        >
                          {active && <Check className="size-3" strokeWidth={3} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <Field label="What would you like to cover?" hint={`Optional. Helps the ${VOCAB.expert} prepare.`}>
                {(id) => (
                  <Textarea
                    id={id}
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Mock interview for a PM role, then feedback on my answers"
                  />
                )}
              </Field>

              {error && (
                <p className="flex items-start gap-2 rounded-control bg-[#fdecec] px-3.5 py-3 text-[13px] font-medium text-danger" role="alert">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
                </p>
              )}

              {/* Desktop CTA */}
              <div className="hidden lg:block">
                <Button type="submit" size="lg" block disabled={submitting}>
                  {ready ? `Confirm & pay ${price}` : "Pick a date and time"}
                </Button>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted">
                  <Lock className="size-3" /> 100% goes to {selectedNgo?.name ?? "your chosen cause"}
                </p>
              </div>
            </div>
          </Card>

          {/* Mobile sticky CTA, above the tab bar */}
          <div className="fixed inset-x-0 bottom-[calc(61px+env(safe-area-inset-bottom))] z-30 border-t border-line bg-canvas/95 px-4 py-3 backdrop-blur-md lg:hidden">
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-base font-bold text-ink">{price}</p>
                <p className="flex items-center gap-1 truncate text-[11px] text-muted">
                  <ShieldCheck className="size-3 shrink-0 text-mint-ink" /> 100% to {selectedNgo?.name ?? "your cause"}
                </p>
              </div>
              <Button type="submit" disabled={submitting}>
                {ready ? "Confirm & pay" : "Pick a slot"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </PageContainer>
  );
}
