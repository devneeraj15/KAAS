"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { clientGetMentors, clientGetNgos } from "@/lib/client-db";
import { GraduationCap } from "lucide-react";

export default function MentorsPage() {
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

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center">
      <section className="w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Page Header */}
        <header className="border-b border-zinc-900 pb-8 mb-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">Directory</p>
          <h1 className="mt-2 text-4xl font-extrabold text-white tracking-tight">Meet Our Mentors</h1>
          <p className="mt-3 text-zinc-400 max-w-2xl">
            Book a 1:1 session with verified experts. Your booking payment goes directly to our NGO partners as a donation.
          </p>
        </header>

        {/* Mentors Grid */}
        {mentors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mentors.map((mentor) => {
              const defaultNgo = ngos.find((n) => n.id === mentor.defaultNgoId);

              return (
                <article
                  key={mentor.id}
                  className="flex flex-col rounded-2xl glass-panel glass-panel-hover p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-indigo-600 to-rose-500 text-white font-extrabold text-xl shadow-lg">
                        {mentor.name.split(" ").map((n: string) => n[0]).join("")}
                      </div>
                      <div>
                        <h2 className="text-lg font-bold text-white leading-tight">{mentor.name}</h2>
                        <p className="text-xs text-zinc-400 mt-1">{mentor.title || "Industry Expert"}</p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-6 text-sm text-zinc-400 leading-relaxed flex-1">
                    {mentor.bio || "No biography provided yet. This mentor supports various community initiatives."}
                  </p>

                  <div className="mt-6 pt-4 border-t border-zinc-900 space-y-3">
                    {defaultNgo && (
                      <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <span className="text-rose-500 text-sm font-semibold">{defaultNgo.logo || "🎓"}</span>
                        <span>Supports <strong>{defaultNgo.name}</strong></span>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <div>
                        <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Session Price</span>
                        <span className="text-lg font-extrabold text-white font-mono">
                          ${(mentor.priceCents / 100).toFixed(0)} <span className="text-xs text-zinc-500 font-normal">USD</span>
                        </span>
                      </div>
                      
                      <Link
                        href={`/book/${mentor.id}`}
                        className="inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-rose-500 px-5 text-sm font-semibold text-white shadow-lg hover:brightness-110 active:scale-[0.98] transition"
                      >
                        Book Session
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-zinc-800 rounded-2xl bg-zinc-900/10">
            <GraduationCap className="size-12 text-zinc-600 mb-4 animate-bounce" />
            <h3 className="text-xl font-bold text-white">No mentors available</h3>
            <p className="text-sm text-zinc-500 mt-2 max-w-sm">
              We are currently onboarding new mentors. Please check back later!
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
