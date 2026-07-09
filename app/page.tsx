"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { clientGetMentors, clientGetNgos } from "@/lib/client-db";
import { HeartHandshake, Users, Gift, Video, ArrowRight } from "lucide-react";

export default function HomePage() {
  const [mounted, setMounted] = useState(false);
  const [mentors, setMentors] = useState<any[]>([]);
  const [ngos, setNgos] = useState<any[]>([]);

  useEffect(() => {
    setMounted(true);
    setMentors(clientGetMentors());
    setNgos(clientGetNgos());
  }, []);

  if (!mounted) {
    return (
      <main className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-violet-500" />
      </main>
    );
  }

  // Calculate stats
  const totalDonatedCents = ngos.reduce((acc, ngo) => acc + (ngo.totalRaisedCents || 0), 0);
  const totalDonatedUSD = (totalDonatedCents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  });

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center">
      {/* Hero Section */}
      <section className="relative w-full max-w-6xl px-4 pt-20 pb-16 sm:px-6 lg:px-8 text-center flex flex-col items-center justify-center overflow-hidden">
        {/* Ambient background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[350px] w-[500px] rounded-full bg-gradient-to-tr from-violet-600/20 to-rose-500/20 blur-[100px] pointer-events-none" />

        <div className="relative z-10 max-w-3xl flex flex-col items-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-950/40 px-3 py-1 text-xs font-semibold text-violet-300 shadow-inner mb-6">
            <HeartHandshake className="size-3 text-rose-500 animate-pulse" />
            Empowering Mentorship & Humanitarian Action
          </div>
          
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl bg-gradient-to-b from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent">
            Turn Knowledge <br />
            Into <span className="bg-gradient-to-r from-violet-400 via-rose-400 to-amber-400 bg-clip-text text-transparent">Charity Donations</span>
          </h1>
          
          <p className="mt-6 text-lg text-zinc-400 leading-relaxed max-w-2xl">
            Book 1:1 mentorship sessions with top technology and engineering leaders. 100% of checkout fees are transferred directly to verified NGOs. Zoom links are auto-generated.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/mentors"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-rose-500 px-6 font-semibold text-white shadow-lg shadow-violet-950/20 hover:brightness-110 active:scale-[0.98] transition"
            >
              Browse Mentors
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/ngos"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-zinc-900 border border-zinc-800 px-6 font-semibold text-zinc-300 hover:text-white hover:bg-zinc-850 hover:border-zinc-700 transition"
            >
              Explore Supported NGOs
            </Link>
          </div>
        </div>
      </section>

      {/* Live Impact Stats */}
      <section className="w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8 glass-panel rounded-2xl shadow-2xl relative z-10 mb-20">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-zinc-900 text-center">
          <div className="pt-4 sm:pt-0">
            <p className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Total Donated</p>
            <p className="mt-2 text-4xl font-extrabold text-white bg-gradient-to-r from-rose-400 to-amber-300 bg-clip-text text-transparent">{totalDonatedUSD}</p>
          </div>
          <div className="pt-6 sm:pt-0">
            <p className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Active Mentors</p>
            <p className="mt-2 text-4xl font-extrabold text-white">{mentors.length}</p>
          </div>
          <div className="pt-6 sm:pt-0">
            <p className="text-sm font-medium text-zinc-500 uppercase tracking-wider">NGO Partners</p>
            <p className="mt-2 text-4xl font-extrabold text-white">{ngos.length}</p>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8 glass-panel rounded-3xl mb-24">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">How Karma Works</h2>
          <p className="mt-4 text-zinc-400">
            A secure, automated cycle of professional growth and humanitarian support.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="flex flex-col items-center p-6 text-center glass-panel glass-panel-hover rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-violet-500 to-indigo-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-950/60 text-violet-400 border border-violet-800 mb-6">
              <Users className="size-6" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-3">1. Select a Mentor</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Find industry-leading practitioners based on their skills, bio, or supported charities.
            </p>
          </div>

          {/* Card 2 */}
          <div className="flex flex-col items-center p-6 text-center glass-panel glass-panel-hover rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-rose-500 to-orange-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-950/60 text-rose-400 border border-rose-800 mb-6">
              <Gift className="size-6" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-3">2. Donate to an NGO</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Donate the booking fee directly to a selected charity via Stripe Connect split-routing.
            </p>
          </div>

          {/* Card 3 */}
          <div className="flex flex-col items-center p-6 text-center glass-panel glass-panel-hover rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 left-0 h-1 w-full bg-gradient-to-r from-emerald-500 to-teal-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-950/60 text-emerald-400 border border-emerald-800 mb-6">
              <Video className="size-6" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-3">3. Meet on Zoom</h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Our webhook auto-creates the Zoom invitation on checkout completion, notifying both parties.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Mentors Preview */}
      <section className="w-full max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-white">Featured Mentors</h2>
            <p className="mt-2 text-zinc-400">Book a 1:1 slot with leading experts</p>
          </div>
          <Link
            href="/mentors"
            className="text-sm font-semibold text-violet-400 hover:text-violet-300 transition-colors flex items-center gap-1.5"
          >
            View all mentors
            <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {mentors.slice(0, 3).map((mentor) => (
            <article
              key={mentor.id}
              className="flex flex-col rounded-2xl glass-panel glass-panel-hover p-6"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-700 text-white font-bold text-lg shadow">
                  {mentor.name.split(" ").map((n: string) => n[0]).join("")}
                </div>
                <div>
                  <h3 className="font-semibold text-white">{mentor.name}</h3>
                  <p className="text-xs text-zinc-400">{mentor.title || "Industry Mentor"}</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-zinc-400 line-clamp-3 leading-relaxed flex-1">
                {mentor.bio || "No biography provided yet."}
              </p>
              <div className="mt-6 pt-4 border-t border-zinc-900/80 flex items-center justify-between">
                <div>
                  <span className="text-xs text-zinc-500 uppercase tracking-wider block">Fee / hr</span>
                  <span className="text-base font-bold text-white font-mono">
                    ${(mentor.priceCents / 100).toFixed(0)}
                  </span>
                </div>
                <Link
                  href={`/book/${mentor.id}`}
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-zinc-900 border border-zinc-800 px-4 text-xs font-semibold text-zinc-200 hover:text-white hover:bg-zinc-800 transition"
                >
                  Book Slot
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
