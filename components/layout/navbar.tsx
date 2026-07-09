"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart, User, Sparkles } from "lucide-react";
import { getCurrentUserClient, setMockRoleClient } from "@/lib/auth";

export function Navbar() {
  const router = useRouter();
  const [activeUser, setActiveUser] = useState<any>(null);

  useEffect(() => {
    // Hydrate user info in client browser
    setActiveUser(getCurrentUserClient());
  }, []);

  const handleSwitchRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUser) return;
    const nextRole = activeUser.role === "MENTOR" ? "MENTEE" : "MENTOR";
    setMockRoleClient(nextRole);
    
    // Use Next.js router to navigate (automatically handles basePath prefix)
    if (nextRole === "MENTOR") {
      router.push("/dashboard/mentor");
    } else {
      router.push("/dashboard/mentee");
    }
    // Update local state
    setTimeout(() => {
      setActiveUser(getCurrentUserClient());
    }, 100);
  };

  const dashboardLink = activeUser?.role === "MENTOR" ? "/dashboard/mentor" : "/dashboard/mentee";

  return (
    <nav className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md text-zinc-100">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-rose-500 text-white shadow-lg group-hover:scale-105 transition-transform duration-200">
                <Heart className="size-5 fill-white/10" />
                <div className="absolute inset-0 rounded-xl bg-violet-450 blur opacity-30 group-hover:opacity-50 transition-opacity" />
              </div>
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent group-hover:text-white transition-colors">
                Karma<span className="text-rose-500 font-extrabold">.</span>
              </span>
            </Link>

            {/* Navigation links */}
            <div className="hidden md:flex items-center gap-1 text-sm font-medium text-zinc-400">
              <Link
                href="/"
                className="rounded-md px-3 py-2 hover:text-white hover:bg-zinc-900 transition-colors"
              >
                Home
              </Link>
              <Link
                href="/mentors"
                className="rounded-md px-3 py-2 hover:text-white hover:bg-zinc-900 transition-colors"
              >
                Mentors
              </Link>
              <Link
                href="/ngos"
                className="rounded-md px-3 py-2 hover:text-white hover:bg-zinc-900 transition-colors"
              >
                NGOs
              </Link>
              {activeUser && (
                <Link
                  href={dashboardLink}
                  className="rounded-md px-3 py-2 hover:text-white hover:bg-zinc-900 transition-colors flex items-center gap-1.5"
                >
                  Dashboard
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                </Link>
              )}
            </div>
          </div>

          {/* User controls / Auth switch */}
          <div className="flex items-center gap-4">
            {activeUser ? (
              <div className="flex items-center gap-3">
                {/* User avatar and name info */}
                <div className="hidden sm:flex flex-col items-end text-xs">
                  <span className="font-semibold text-zinc-200">{activeUser.name}</span>
                  <span className="text-zinc-500 font-mono tracking-tighter">{activeUser.role} MODE</span>
                </div>

                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-300">
                  <User className="size-4" />
                </div>

                {/* Role Switcher Button */}
                <form onSubmit={handleSwitchRole}>
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-900 border border-zinc-800 px-3 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 hover:border-zinc-700 transition cursor-pointer"
                  >
                    <Sparkles className="size-3 text-amber-500" />
                    Switch to {activeUser.role === "MENTOR" ? "Mentee" : "Mentor"}
                  </button>
                </form>
              </div>
            ) : (
              <Link
                href="/signup"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-4 text-sm font-semibold text-white shadow hover:opacity-90 transition"
              >
                Get Started
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
