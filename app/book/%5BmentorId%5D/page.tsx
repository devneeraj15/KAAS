"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { clientGetMentor, clientGetNgos, clientCreateSession } from "@/lib/client-db";
import { getCurrentUserClient } from "@/lib/auth";
import { Heart, CalendarDays, HeartHandshake, Info } from "lucide-react";

interface BookPageProps {
  params: Promise<{
    mentorId: string;
  }>;
}

export default function BookMentorPage({ params }: BookPageProps) {
  const router = useRouter();
  const { mentorId } = use(params);

  const [mounted, setMounted] = useState(false);
  const [mentor, setMentor] = useState<any>(null);
  const [ngos, setNgos] = useState<any[]>([]);
  const [activeUser, setActiveUser] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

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
    
    const user = getCurrentUserClient();
    setActiveUser(user);

    if (m && loadedNgos.length > 0) {
      // Default to mentor default NGO or the first NGO in the list
      setSelectedNgoId(m.defaultNgoId || loadedNgos[0].id);
    }
  }, [mentorId]);

  if (!mounted) {
    return (
      <main className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-violet-500" />
      </main>
    );
  }

  if (!mentor) {
    return (
      <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
        <div className="text-center rounded-2xl glass-panel p-8 max-w-sm">
          <h2 className="text-xl font-bold text-white">Mentor Not Found</h2>
          <p className="text-sm text-zinc-400 mt-2">The mentor profile you are trying to book does not exist.</p>
          <Link href="/mentors" className="mt-4 inline-block text-xs font-semibold text-violet-400">Back to Directory</Link>
        </div>
      </main>
    );
  }

  // Generate next 5 days as options
  const dateOptions = [];
  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  for (let i = 1; i <= 5; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split("T")[0]; // YYYY-MM-DD
    const label = `${daysOfWeek[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()}`;
    dateOptions.push({ value: dateStr, label });
  }

  const timeSlots = [
    { value: "09:00", label: "9:00 AM UTC" },
    { value: "11:00", label: "11:00 AM UTC" },
    { value: "14:00", label: "2:00 PM UTC" },
    { value: "16:00", label: "4:00 PM UTC" }
  ];

  const defaultNgo = ngos.find((n) => n.id === mentor.defaultNgoId) || ngos[0];

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!activeUser) {
      setError("You must be logged in to book a session.");
      return;
    }

    if (activeUser.role !== "MENTEE") {
      setError("Only Mentees can book sessions. Please switch your role to 'Mentee' in the navbar top-right switcher first!");
      return;
    }

    if (!selectedDate || !selectedSlot || !selectedNgoId) {
      setError("Please select a date, time slot, and supported NGO to continue.");
      return;
    }

    try {
      // Combine date and slot time
      const scheduledAt = new Date(`${selectedDate}T${selectedSlot}:00.000Z`);

      // Create session in local storage client database
      const newSession = clientCreateSession({
        mentorId: mentor.id,
        menteeId: activeUser.id,
        ngoId: selectedNgoId,
        scheduledAt,
        priceCents: mentor.priceCents,
        currency: "usd",
        notes
      });

      // Redirect to client-side checkout simulator
      router.push(`/checkout/simulate?sessionId=${newSession.id}`);
    } catch (err: any) {
      setError(err.message || "Failed to create booking.");
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col items-center">
      <section className="w-full max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link
          href="/mentors"
          className="text-sm font-semibold text-zinc-400 hover:text-white transition flex items-center gap-1.5 mb-8"
        >
          ← Back to Mentors
        </Link>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-4 text-sm text-red-400 mb-8 max-w-5xl">
            ⚠️ {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Mentor Profile Summary */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl glass-panel p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-rose-500 text-white font-extrabold text-2xl shadow-lg">
                  {mentor.name.split(" ").map((n: string) => n[0]).join("")}
                </div>
                <div>
                  <h1 className="text-xl font-bold text-white leading-tight">{mentor.name}</h1>
                  <p className="text-sm text-zinc-400 mt-1">{mentor.title || "Industry Expert"}</p>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">About Mentor</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {mentor.bio || "No biography provided yet."}
                </p>
              </div>

              <div className="space-y-4 pt-4 border-t border-zinc-900">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Default Supported NGO</h3>
                {defaultNgo && (
                  <div className="rounded-xl border border-zinc-900 bg-zinc-950/50 p-4">
                    <div className="flex items-center gap-2">
                      <span className="text-rose-500 text-xl font-semibold">{defaultNgo.logo || "🎓"}</span>
                      <span className="font-bold text-sm text-white">{defaultNgo.name}</span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-2 leading-normal">{defaultNgo.description}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Note on Stripe / Connect */}
            <div className="rounded-2xl border border-violet-950/40 bg-violet-950/10 p-5 flex items-start gap-3">
              <Info className="size-5 text-violet-400 shrink-0 mt-0.5" />
              <div className="text-xs text-violet-300/80 leading-relaxed">
                <strong className="text-violet-200">How payment works:</strong> When you complete the payment, the funds are routed directly via Stripe Connect split payments to the selected NGO's Stripe account.
              </div>
            </div>
          </div>

          {/* Right Column: Booking Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl glass-panel p-6 md:p-8 space-y-6">
              <h2 className="text-xl font-bold text-white">Book Mentorship Session</h2>

              <form onSubmit={handleBookingSubmit} className="space-y-6">
                {/* 1. Date Selector */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
                    <CalendarDays className="size-4 text-violet-400" />
                    Select a Date
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {dateOptions.map((opt) => (
                      <label
                        key={opt.value}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border cursor-pointer transition text-center select-none ${
                          selectedDate === opt.value
                            ? "border-violet-500 bg-violet-950/30"
                            : "border-zinc-900 bg-zinc-950/60 hover:bg-zinc-900 hover:border-zinc-800"
                        }`}
                      >
                        <input
                          type="radio"
                          name="date"
                          value={opt.value}
                          checked={selectedDate === opt.value}
                          onChange={(e) => setSelectedDate(e.target.value)}
                          className="sr-only"
                          required
                        />
                        <span className={`text-sm font-semibold ${selectedDate === opt.value ? "text-white" : "text-zinc-200"}`}>
                          {opt.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 2. Time Slot Selector */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-zinc-300">Select a Time Slot</label>
                  <div className="grid grid-cols-2 gap-2">
                    {timeSlots.map((opt) => (
                      <label
                        key={opt.value}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border cursor-pointer transition text-center select-none ${
                          selectedSlot === opt.value
                            ? "border-violet-500 bg-violet-950/30"
                            : "border-zinc-900 bg-zinc-950/60 hover:bg-zinc-900 hover:border-zinc-800"
                        }`}
                      >
                        <input
                          type="radio"
                          name="slot"
                          value={opt.value}
                          checked={selectedSlot === opt.value}
                          onChange={(e) => setSelectedSlot(e.target.value)}
                          className="sr-only"
                          required
                        />
                        <span className={`text-sm font-semibold ${selectedSlot === opt.value ? "text-white" : "text-zinc-200"}`}>
                          {opt.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 3. NGO Selector */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
                    <HeartHandshake className="size-4 text-rose-500" />
                    Select NGO to Support
                  </label>
                  <div className="grid grid-cols-1 gap-2.5">
                    {ngos.map((ngo) => (
                      <label
                        key={ngo.id}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition select-none ${
                          selectedNgoId === ngo.id
                            ? "border-rose-500 bg-rose-950/10"
                            : "border-zinc-900 bg-zinc-950/60 hover:bg-zinc-900 hover:border-zinc-800"
                        }`}
                      >
                        <input
                          type="radio"
                          name="ngoId"
                          value={ngo.id}
                          checked={selectedNgoId === ngo.id}
                          onChange={(e) => setSelectedNgoId(e.target.value)}
                          className="mt-1 accent-rose-500"
                          required
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-base">{ngo.logo || "🎓"}</span>
                            <span className={`text-sm font-bold ${selectedNgoId === ngo.id ? "text-white" : "text-zinc-200"}`}>
                              {ngo.name}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-500 mt-1 leading-normal">
                            {ngo.description}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* 4. Session Notes */}
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-zinc-300">Session Notes & Agenda</label>
                  <textarea
                    name="notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Describe what you want to learn or achieve in this session (optional)..."
                    className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-4 text-sm text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 transition"
                  />
                </div>

                {/* Pricing Summary */}
                <div className="rounded-xl border border-zinc-900 bg-zinc-900/10 p-4 space-y-2.5">
                  <div className="flex justify-between text-sm text-zinc-400">
                    <span>1 Hour Mentorship Booking</span>
                    <span className="font-mono text-zinc-200">${(mentor.priceCents / 100).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-zinc-400 pb-2 border-b border-zinc-900/80">
                    <span>NGO Direct Donation</span>
                    <span className="font-mono text-emerald-400">100%</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-white pt-1">
                    <span>Total Checkout Price</span>
                    <span className="font-mono">${(mentor.priceCents / 100).toFixed(2)}</span>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="w-full inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-rose-500 px-6 font-semibold text-white shadow-lg hover:brightness-110 active:scale-[0.98] transition cursor-pointer"
                >
                  <Heart className="size-4 fill-white/10" />
                  Continue to Donation
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
