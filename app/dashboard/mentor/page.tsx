import { CalendarClock, HeartHandshake, Trophy, Users, ShieldCheck } from "lucide-react";
import { SessionCard } from "@/components/dashboard/session-card";
import { getUpcomingSessions } from "@/lib/db-service";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function MentorDashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/mentors");
  }

  if (user.role !== "MENTOR") {
    // If not mentor, redirect to mentee dashboard
    redirect("/dashboard/mentee");
  }

  // Fetch upcoming sessions for Mentor
  const sessions = await getUpcomingSessions(user.id, "MENTOR");

  // Calculate totals
  const totalKarma = user.karma_points || 0;
  const activeSessionsCount = sessions.filter((s) => s.status === "PAID").length;
  const pendingSessionsCount = sessions.filter((s) => s.status === "PENDING").length;

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center">
      <section className="w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        {/* Dashboard Header */}
        <header className="flex flex-wrap items-end justify-between gap-6 border-b border-zinc-900 pb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">Mentor Space</p>
            <h1 className="mt-2 text-4xl font-extrabold text-white tracking-tight">Mentorship Dashboard</h1>
            <p className="mt-2 text-sm text-zinc-400">
              Review upcoming bookings, start meetings as a Zoom host, and track your global impact.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex flex-wrap gap-3">
            {/* Karma Points */}
            <div className="rounded-xl border border-zinc-900 bg-zinc-950/40 p-4 min-w-[150px] flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute top-0 right-0 h-16 w-16 bg-amber-500/5 rounded-full blur-xl pointer-events-none" />
              <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <Trophy className="size-3.5 text-amber-500" />
                Karma Points
              </span>
              <span className="text-3xl font-black text-white font-mono mt-1.5">{totalKarma}</span>
            </div>

            {/* Confirmed Hosted Sessions */}
            <div className="rounded-xl border border-zinc-900 bg-zinc-950/40 p-4 min-w-[120px] flex flex-col justify-between">
              <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-emerald-500" />
                Confirmed
              </span>
              <span className="text-2xl font-extrabold text-white font-mono mt-1.5">{activeSessionsCount}</span>
            </div>

            {/* Pending payment sessions */}
            <div className="rounded-xl border border-zinc-900 bg-zinc-950/40 p-4 min-w-[120px] flex flex-col justify-between">
              <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="size-3.5 text-zinc-500" />
                Pending
              </span>
              <span className="text-2xl font-extrabold text-white font-mono mt-1.5">{pendingSessionsCount}</span>
            </div>
          </div>
        </header>

        {/* Sessions list */}
        {sessions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {sessions.map((session) => (
              <SessionCard key={session.id} session={session} perspective="mentor" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/10">
            <CalendarClock className="size-12 text-zinc-600 mb-4 animate-pulse" />
            <h3 className="text-xl font-bold text-white">No upcoming sessions</h3>
            <p className="text-sm text-zinc-500 mt-2 max-w-sm">
              Your booked and confirmed sessions will appear here. Share your profile with prospective mentees to schedule slots.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
