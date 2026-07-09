"use client";

import { useEffect, useState } from "react";
import { clientGetNgos } from "@/lib/client-db";
import { ShieldCheck, Landmark } from "lucide-react";

export default function NgosPage() {
  const [mounted, setMounted] = useState(false);
  const [ngos, setNgos] = useState<any[]>([]);

  useEffect(() => {
    setMounted(true);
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
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-500">Charity partners</p>
          <h1 className="mt-2 text-4xl font-extrabold text-white tracking-tight">NGO Directory</h1>
          <p className="mt-3 text-zinc-400 max-w-2xl">
            Meet the non-profit organizations we partner with. Every dollar spent on mentorship is routed directly to these foundations via secure Stripe Connect transfers.
          </p>
        </header>

        {/* NGOs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ngos.map((ngo) => {
            const raisedUSD = ((ngo.totalRaisedCents || 0) / 100).toLocaleString("en-US", {
              style: "currency",
              currency: "USD",
              maximumFractionDigits: 0
            });

            return (
              <article
                key={ngo.id}
                className="flex flex-col justify-between rounded-2xl glass-panel glass-panel-hover p-6"
              >
                <div>
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900 border border-zinc-800 text-3xl shadow-md">
                    {ngo.logo || "🎓"}
                  </div>
                  
                  <h2 className="text-xl font-bold text-white mt-6 leading-tight">{ngo.name}</h2>
                  
                  <p className="text-xs font-mono text-zinc-500 mt-2 flex items-center gap-1.5">
                    <ShieldCheck className="size-3.5 text-emerald-500" />
                    Tax ID: {ngo.tax_id}
                  </p>

                  <p className="mt-4 text-sm text-zinc-400 leading-relaxed">
                    {ngo.description || "Verified partner NGO supporting global impact."}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-zinc-900/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Raised to date</span>
                    <span className="text-xl font-extrabold text-white font-mono bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                      {raisedUSD}
                    </span>
                  </div>
                  <div className="inline-flex h-8 items-center gap-1 rounded-full bg-zinc-900 border border-zinc-800 px-3 text-[10px] font-semibold text-zinc-400 font-mono">
                    <Landmark className="size-3 text-zinc-500" />
                    CONNECTED
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
