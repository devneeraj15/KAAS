"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, HeartHandshake, ShieldCheck, Milestone } from "lucide-react";
import { SessionCard } from "@/components/dashboard/session-card";
import { clientGetUpcomingSessions } from "@/lib/client-db";
import { getCurrentUserClient } from "@/lib/auth";

export default function MenteeDashboardPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [activeUser, setActiveUser] = useState<any>(null);
  const [sessions, setSessions] = useState<any[]>([]);

  useEffect(() => {
    setMounted(true);
    const user = getCurrentUserClient();
    if (!user) {
      router.push("/signup");
      return;
    }
    setActiveUser(user);
    setSessions(clientGetUpcomingSessions(user.id, "MENTEE"));
  }, [router]);

  if (!mounted || !activeUser) {
    return (
      <main className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-violet-500" />
      </main>
    );
  }

  // Calculate totals
  const paidSessionsCount = sessions.filter((s) => s.status === "PAID").length;
  const pendingSessionsCount = sessions.filter((s) => s.status === "PENDING").length;
  const totalSpentCents = sessions
    .filter((s) => s.status === "PAID" || s.status === "COMPLETED")
    .reduce((sum, s) => sum + s.priceCents, 0);

  const totalSpentUSD = (totalSpentCents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  });

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center">
      <section className="w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
        {/* Dashboard Header */}
        <header className="flex flex-wrap items-end justify-between gap-6 border-b border-zinc-900 pb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-500">Mentee Space</p>
            <h1 className="mt-2 text-4xl font-extrabold text-white tracking-tight">My Upcoming Sessions</h1>
            <p className="mt-2 text-sm text-zinc-400">
              Manage your bookings, launch upcoming Zoom meetings, and review your donation history.
            </p>
          </div>
          
          {/* Quick Metrics */}
          <div className="flex flex-wrap gap-3">
            {/* Total Donated */}
            <div className="rounded-xl border border-zinc-900 bg-zinc-950/40 p-4 min-w-[140px] flex flex-col justify-between">
              <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <HeartHandshake className="size-3.5 text-rose-500" />
                Donated
              </span>
              <span className="text-2xl font-extrabold text-white font-mono mt-1.5">{totalSpentUSD}</span>
            </div>
            
            {/* Paid Meetings count */}
            <div className="rounded-xl border border-zinc-900 bg-zinc-950/40 p-4 min-w-[120px] flex flex-col justify-between">
              <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="size-3.5 text-emerald-500" />
                Confirmed
              </span>
              <span className="text-2xl font-extrabold text-white font-mono mt-1.5">{paidSessionsCount}</span>
            </div>

            {/* Pending payment meetings count */}
            <div className="rounded-xl border border-zinc-900 bg-zinc-950/40 p-4 min-w-[120px] flex flex-col justify-between">
              <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
                <Milestone className="size-3.5 text-amber-500" />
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
              <SessionCard key={session.id} session={session} perspective="mentee" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/10">
            <CalendarClock className="size-12 text-zinc-600 mb-4 animate-pulse" />
            <h3 className="text-xl font-bold text-white">No upcoming sessions yet</h3>
            <p className="text-sm text-zinc-500 mt-2 max-w-sm">
              Your booked sessions will appear here with NGO donation status and Zoom links. Find a mentor to start.
            </p>
            <a
              href="/mentors"
              className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-zinc-900 border border-zinc-800 px-5 text-sm font-semibold text-zinc-200 hover:text-white hover:bg-zinc-850 hover:border-zinc-700 transition"
            >
              Book a Mentor
            </a>
          </div>
        )}
      </section>
    </main>
  );
}
