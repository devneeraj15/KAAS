"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { clientGetSession, clientMarkSessionPaid, clientUpdateSessionZoom } from "@/lib/client-db";
import { CreditCard, ShieldCheck, HeartHandshake, CalendarDays, Coins } from "lucide-react";

function SimulateCheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("sessionId");

  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    if (sessionId) {
      setSession(clientGetSession(sessionId));
    }
  }, [sessionId]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-violet-500" />
      </div>
    );
  }

  if (!sessionId || !session) {
    return (
      <div className="text-center p-8 text-zinc-400">
        <p>No active checkout session found. Redirecting to dashboard...</p>
        <button
          onClick={() => router.push("/dashboard/mentee")}
          className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-zinc-900 border border-zinc-800 px-4 text-xs font-semibold text-zinc-300 hover:text-white"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  if (session.status !== "PENDING") {
    return (
      <div className="text-center p-8 text-zinc-400">
        <p>This session is already paid or completed.</p>
        <button
          onClick={() => router.push("/dashboard/mentee")}
          className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-zinc-900 border border-zinc-800 px-4 text-xs font-semibold text-zinc-300 hover:text-white"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // 1. Mark session paid in client local storage
      const paidSession = clientMarkSessionPaid(
        session.id,
        `cs_sim_${crypto.randomUUID().slice(0, 8)}`,
        `pi_sim_${crypto.randomUUID().slice(0, 8)}`
      );

      // 2. Generate mock Zoom links
      const mockMeetingId = Math.floor(Math.random() * 10000000000).toString();
      const mockZoomLink = `https://zoom.us/j/${mockMeetingId}`;
      const mockZoomStartUrl = `https://zoom.us/s/${mockMeetingId}?zak=mock_token_` + crypto.randomUUID();

      // 3. Update Zoom details in client local storage
      clientUpdateSessionZoom(
        paidSession.id,
        mockZoomLink,
        mockZoomStartUrl,
        mockMeetingId
      );

      // 4. Redirect back to mentee dashboard
      router.push(`/dashboard/mentee?checkout=success&session=${session.id}`);
    } catch (err: any) {
      setError(err.message || "Failed to complete simulated payment.");
      setLoading(false);
    }
  };

  const priceUSD = (session.priceCents / 100).toFixed(2);

  return (
    <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-2xl border border-zinc-900 bg-zinc-950/40 overflow-hidden shadow-2xl relative">
      {error && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 rounded-xl border border-red-500/30 bg-red-950/20 p-4 text-sm text-red-400 max-w-md z-50">
          ⚠️ {error}
        </div>
      )}

      {/* Glow accent */}
      <div className="absolute -top-12 -left-12 h-64 w-64 rounded-full bg-violet-600/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -right-12 h-64 w-64 rounded-full bg-rose-500/10 blur-3xl pointer-events-none" />

      {/* Left Pane: Order Summary */}
      <div className="md:col-span-5 bg-zinc-900/40 p-6 md:p-8 flex flex-col justify-between border-b md:border-b-0 md:border-r border-zinc-900 relative z-10">
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-400 uppercase">
              Demo Sandbox
            </span>
          </div>

          <div className="space-y-1">
            <p className="text-sm font-semibold text-zinc-500">Pay & Donate</p>
            <p className="text-4xl font-extrabold text-white font-mono">${priceUSD}</p>
          </div>

          {/* NGO info */}
          <div className="space-y-3.5 pt-4 border-t border-zinc-900/80">
            <div className="flex items-center gap-2 text-sm">
              <HeartHandshake className="size-4 text-rose-500" />
              <span className="font-bold text-zinc-300">100% to Charity</span>
            </div>
            <div className="rounded-xl border border-zinc-850 bg-zinc-950/30 p-3.5">
              <p className="text-xs text-zinc-400 leading-normal">
                Booking donation goes directly to:
              </p>
              <div className="flex items-center gap-1.5 mt-2">
                <span className="text-sm">{session.ngo?.logo || "🎓"}</span>
                <span className="text-xs font-bold text-white">{session.ngo?.name}</span>
              </div>
            </div>
          </div>

          {/* Session details */}
          <div className="space-y-2 pt-4 border-t border-zinc-900/80 text-xs text-zinc-400">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-3.5 text-violet-400" />
              <span>
                {new Intl.DateTimeFormat("en", {
                  dateStyle: "medium",
                  timeStyle: "short"
                }).format(new Date(session.scheduledAt))}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Coins className="size-3.5 text-amber-500" />
              <span>Mentorship session with {session.mentor?.name || session.mentor?.email}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 text-[10px] text-zinc-500 flex items-center gap-1.5">
          <ShieldCheck className="size-4 text-zinc-400 shrink-0" />
          Stripe Connect Checkout Simulation Mode
        </div>
      </div>

      {/* Right Pane: Payment Fields */}
      <form
        onSubmit={handleCheckoutSubmit}
        className="md:col-span-7 p-6 md:p-8 space-y-6 relative z-10"
      >
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <CreditCard className="size-5 text-violet-500" />
          Simulate Payment
        </h2>

        <div className="space-y-4">
          {/* Email Address */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400">Email Address</label>
            <input
              type="email"
              defaultValue={session.mentee?.email}
              disabled
              className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-500 cursor-not-allowed outline-none"
            />
          </div>

          {/* Card Details Group */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400">Card Information</label>
            <div className="rounded-xl border border-zinc-900 bg-zinc-950/60 overflow-hidden divide-y divide-zinc-900">
              {/* Card Number */}
              <input
                type="text"
                placeholder="4242 4242 4242 4242"
                defaultValue="4242 4242 4242 4242"
                className="w-full bg-transparent p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none"
                required
              />
              
              {/* Exp / CVC */}
              <div className="grid grid-cols-2 divide-x divide-zinc-900">
                <input
                  type="text"
                  placeholder="MM / YY"
                  defaultValue="12 / 28"
                  className="w-full bg-transparent p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none text-center"
                  required
                />
                <input
                  type="text"
                  placeholder="CVC"
                  defaultValue="123"
                  className="w-full bg-transparent p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none text-center"
                  required
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-zinc-400">Name on Card</label>
            <input
              type="text"
              name="cardholderName"
              placeholder="Name on Card"
              defaultValue={session.mentee?.name || "Peter Parker"}
              className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800"
              required
            />
          </div>
        </div>

        {/* Sandbox Warning Banner */}
        <div className="rounded-xl border border-amber-950/40 bg-amber-950/10 p-4 text-[11px] text-amber-300/80 leading-normal">
          <strong>Stripe sandbox mode active.</strong> No real money will be charged. Clicking the button below simulates a successful Stripe payment callback.
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-rose-500 px-6 font-semibold text-white shadow-lg hover:brightness-110 active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
        >
          {loading ? "Processing..." : `Pay and Donate $${priceUSD}`}
        </button>
      </form>
    </div>
  );
}

export default function SimulateCheckoutPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-violet-500" />
      </main>
    }>
      <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
        <SimulateCheckoutContent />
      </main>
    </Suspense>
  );
}
