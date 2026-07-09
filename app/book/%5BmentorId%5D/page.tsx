import Link from "next/link";
import { notFound } from "next/navigation";
import { getMentor, getNgos } from "@/lib/db-service";
import { bookMentorSession } from "@/app/actions/payments";
import { Heart, CalendarDays, HeartHandshake, Info } from "lucide-react";

interface BookPageProps {
  params: Promise<{
    mentorId: string;
  }>;
}

export default async function BookMentorPage({ params }: BookPageProps) {
  const { mentorId } = await params;
  const mentor = await getMentor(mentorId);
  if (!mentor) {
    notFound();
  }

  const ngos = await getNgos();

  // Generate next 5 days as options (skipping weekends if we want, or just next 5 calendar days)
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

              <form action={bookMentorSession} className="space-y-6">
                <input type="hidden" name="mentorId" value={mentor.id} />

                {/* 1. Date Selector */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
                    <CalendarDays className="size-4 text-violet-400" />
                    Select a Date
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {dateOptions.map((opt, idx) => (
                      <label
                        key={opt.value}
                        className="flex flex-col items-center justify-center p-3 rounded-xl border border-zinc-900 bg-zinc-950/60 hover:bg-zinc-900 hover:border-zinc-800 cursor-pointer transition text-center select-none has-[:checked]:border-violet-500 has-[:checked]:bg-violet-950/30 group"
                      >
                        <input
                          type="radio"
                          name="date"
                          value={opt.value}
                          defaultChecked={idx === 0}
                          className="sr-only"
                          required
                        />
                        <span className="text-sm font-semibold text-zinc-200 group-has-[:checked]:text-white">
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
                    {timeSlots.map((opt, idx) => (
                      <label
                        key={opt.value}
                        className="flex flex-col items-center justify-center p-3 rounded-xl border border-zinc-900 bg-zinc-950/60 hover:bg-zinc-900 hover:border-zinc-800 cursor-pointer transition text-center select-none has-[:checked]:border-violet-500 has-[:checked]:bg-violet-950/30 group"
                      >
                        <input
                          type="radio"
                          name="slot"
                          value={opt.value}
                          defaultChecked={idx === 1}
                          className="sr-only"
                          required
                        />
                        <span className="text-sm font-semibold text-zinc-200 group-has-[:checked]:text-white">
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
                        className="flex items-start gap-3 p-3.5 rounded-xl border border-zinc-900 bg-zinc-950/60 hover:bg-zinc-900 hover:border-zinc-800 cursor-pointer transition select-none has-[:checked]:border-rose-500 has-[:checked]:bg-rose-950/10 group"
                      >
                        <input
                          type="radio"
                          name="ngoId"
                          value={ngo.id}
                          defaultChecked={ngo.id === defaultNgo.id}
                          className="mt-1 accent-rose-500"
                          required
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-base">{ngo.logo || "🎓"}</span>
                            <span className="text-sm font-bold text-zinc-200 group-has-[:checked]:text-white">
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
