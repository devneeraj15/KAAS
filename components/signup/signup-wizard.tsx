"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { clientCreateUser, clientCreateNgo } from "@/lib/client-db";
import { setMockRoleClient, setActiveUserIdClient } from "@/lib/auth";
import { User, ShieldCheck, HeartHandshake, HelpCircle, ArrowRight, Check } from "lucide-react";

interface SignupWizardProps {
  ngos: Array<{ id: string; name: string }>;
}

export function SignupWizard({ ngos }: SignupWizardProps) {
  const router = useRouter();
  const [persona, setPersona] = useState<"MENTEE" | "MENTOR" | "NGO" | null>(null);
  const [claim80G, setClaim80G] = useState(false);
  const [acceptsFCRA, setAcceptsFCRA] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Client-Side Signup Handlers
  const handleMenteeSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const name = formData.get("name") as string;
      const email = formData.get("email") as string;
      const password = formData.get("password") as string;
      const claimTaxExemption = formData.get("claimTaxExemption") === "true";
      const pan = formData.get("pan") as string;

      if (!name || !email || !password) {
        throw new Error("Missing mandatory fields: Name, Email, and Password.");
      }

      if (claimTaxExemption) {
        if (!pan) {
          throw new Error("PAN is mandatory to claim Section 80G tax deductions.");
        }
        // Simple PAN Validation Regex: 5 letters, 4 numbers, 1 letter
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        if (!panRegex.test(pan.toUpperCase())) {
          throw new Error("Invalid PAN format. Must be like ABCDE1234F.");
        }
      }

      // Create mentee user in client db
      const newUser = clientCreateUser({
        email,
        role: "MENTEE",
        name,
        priceCents: 0
      });

      // Log in client-side
      setMockRoleClient("MENTEE");
      setActiveUserIdClient(newUser.id, "MENTEE");

      // Redirect
      router.push("/dashboard/mentee");
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during signup.");
      setLoading(false);
    }
  };

  const handleMentorSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const name = formData.get("name") as string;
      const email = formData.get("email") as string;
      const password = formData.get("password") as string;
      const title = formData.get("title") as string;
      const bio = formData.get("bio") as string;
      const priceUSD = parseFloat(formData.get("priceUSD") as string || "50");
      const defaultNgoId = formData.get("defaultNgoId") as string;
      const proBonoConsent = formData.get("proBonoConsent") === "true";

      if (!name || !email || !password || !defaultNgoId) {
        throw new Error("Missing mandatory fields: Name, Email, Password, or NGO selection.");
      }

      if (!proBonoConsent) {
        throw new Error("You must agree to the pro bono volunteering terms to onboard as a mentor.");
      }

      const priceCents = Math.round(priceUSD * 100);

      // Create mentor user in client db
      const newUser = clientCreateUser({
        email,
        role: "MENTOR",
        name,
        title,
        bio,
        defaultNgoId,
        priceCents
      });

      // Log in client-side
      setMockRoleClient("MENTOR");
      setActiveUserIdClient(newUser.id, "MENTOR");

      // Redirect
      router.push("/dashboard/mentor");
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during signup.");
      setLoading(false);
    }
  };

  const handleNgoSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const name = formData.get("name") as string;
      const taxId = formData.get("taxId") as string; // NGO Business PAN
      const exemption80G = formData.get("exemption80G") as string;
      const registration12A = formData.get("registration12A") as string;
      const darpanId = formData.get("darpanId") as string;
      const description = formData.get("description") as string;
      const logo = formData.get("logo") as string || "🏢";
      const acceptsInternational = formData.get("acceptsInternational") === "true";
      const fcraRegNumber = formData.get("fcraRegNumber") as string;
      
      if (!name || !taxId || !exemption80G || !registration12A || !darpanId) {
        throw new Error("Missing mandatory NGO credentials.");
      }

      if (acceptsInternational && !fcraRegNumber) {
        throw new Error("FCRA registration is mandatory to accept international donations.");
      }

      // Create NGO in client db
      clientCreateNgo({
        name,
        tax_id: taxId.toUpperCase(),
        stripe_connect_id: `acct_sim_${crypto.randomUUID().slice(0, 8)}`,
        description: description || "Verified NGO dedicated to social impact.",
        logo
      });

      // Redirect
      router.push("/ngos");
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during signup.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl rounded-2xl glass-panel p-6 md:p-8 space-y-8 shadow-2xl relative">
      {/* Dynamic glow accent */}
      <div className="absolute -top-12 -left-12 h-48 w-48 rounded-full bg-violet-600/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -right-12 h-48 w-48 rounded-full bg-rose-500/10 blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="text-center relative z-10">
        <h1 className="text-3xl font-extrabold tracking-tight text-white">Join Karma</h1>
        <p className="text-sm text-zinc-400 mt-2">
          {persona === null
            ? "Select your role to start turning knowledge into impact."
            : `Set up your Indian compliance onboarding as ${persona}`}
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-950/20 p-4 text-sm text-red-400 relative z-10">
          ⚠️ {error}
        </div>
      )}

      {/* Step 1: Persona Selection */}
      {persona === null && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
          {/* Mentee Card */}
          <button
            onClick={() => setPersona("MENTEE")}
            className="flex flex-col items-center p-6 text-center rounded-xl border border-zinc-900 bg-zinc-950/30 hover:border-violet-500 hover:bg-violet-950/10 transition select-none group cursor-pointer"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-950/60 text-violet-400 border border-violet-800 mb-4 group-hover:scale-105 transition-transform">
              <User className="size-6" />
            </div>
            <h3 className="text-base font-bold text-white">Mentee</h3>
            <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
              Book sessions, learn from experts, and claim 80G tax deductions.
            </p>
          </button>

          {/* Mentor Card */}
          <button
            onClick={() => setPersona("MENTOR")}
            className="flex flex-col items-center p-6 text-center rounded-xl border border-zinc-900 bg-zinc-950/30 hover:border-rose-500 hover:bg-rose-950/10 transition select-none group cursor-pointer"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-950/60 text-rose-400 border border-rose-800 mb-4 group-hover:scale-105 transition-transform">
              <ShieldCheck className="size-6" />
            </div>
            <h3 className="text-base font-bold text-white">Mentor</h3>
            <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
              Donate 100% of your booking fee directly to verified NGOs.
            </p>
          </button>

          {/* NGO Card */}
          <button
            onClick={() => setPersona("NGO")}
            className="flex flex-col items-center p-6 text-center rounded-xl border border-zinc-900 bg-zinc-950/30 hover:border-emerald-500 hover:bg-emerald-950/10 transition select-none group cursor-pointer"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-950/60 text-emerald-400 border border-emerald-800 mb-4 group-hover:scale-105 transition-transform">
              <HeartHandshake className="size-6" />
            </div>
            <h3 className="text-base font-bold text-white">NGO</h3>
            <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
              Register, list your details, and receive direct Stripe payments.
            </p>
          </button>
        </div>
      )}

      {/* Step 2: Mentee Form */}
      {persona === "MENTEE" && (
        <form onSubmit={handleMenteeSubmit} className="space-y-6 relative z-10">
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white border-b border-zinc-900 pb-2">Mentee Profile Details</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400">Full Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Peter Parker"
                  className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400">Email Address</label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="e.g. peter@parker.com"
                  className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400">Password</label>
              <input
                type="password"
                name="password"
                required
                placeholder="Choose a password"
                className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800"
              />
            </div>

            {/* Indian 80G Tax Exemption Declaration */}
            <div className="rounded-xl border border-zinc-900 bg-zinc-950/50 p-4 space-y-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  value="true"
                  name="claimTaxExemption"
                  checked={claim80G}
                  onChange={(e) => setClaim80G(e.target.checked)}
                  className="mt-1 accent-violet-500"
                />
                <div className="flex-1">
                  <span className="text-sm font-semibold text-zinc-200">
                    I want to claim 80G Tax Exemption (Indian Residents)
                  </span>
                  <p className="text-xs text-zinc-500 mt-1 leading-normal">
                    Check this box if you require an 80G tax benefit certificate. The NGO will issue a Form 10BE certificate using your PAN card.
                  </p>
                </div>
              </label>

              {/* Conditional PAN & Address slide down */}
              {claim80G && (
                <div className="space-y-4 pt-3 border-t border-zinc-900/60 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-zinc-400">PAN Card Number</label>
                    <input
                      type="text"
                      name="pan"
                      required
                      placeholder="e.g. ABCDE1234F"
                      className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800 uppercase"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-zinc-400">Mailing Address (for receipts)</label>
                    <textarea
                      name="address"
                      required
                      rows={2}
                      placeholder="Enter your registered billing address in India"
                      className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between items-center gap-4">
            <button
              type="button"
              onClick={() => setPersona(null)}
              className="text-xs font-semibold text-zinc-500 hover:text-zinc-300 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 font-semibold text-white shadow hover:bg-violet-500 active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
            >
              {loading ? "Creating Profile..." : "Create Account"}
              <ArrowRight className="size-4" />
            </button>
          </div>
        </form>
      )}

      {/* Step 2: Mentor Form */}
      {persona === "MENTOR" && (
        <form onSubmit={handleMentorSubmit} className="space-y-6 relative z-10">
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white border-b border-zinc-900 pb-2">Mentor Onboarding</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400">Full Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Sarah Connor"
                  className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400">Email Address</label>
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="e.g. sarah@karma.local"
                  className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400">Password</label>
                <input
                  type="password"
                  name="password"
                  required
                  placeholder="Choose a password"
                  className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400">Job Title / Specialty</label>
                <input
                  type="text"
                  name="title"
                  required
                  placeholder="e.g. Staff Security Architect"
                  className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400">Biography</label>
              <textarea
                name="bio"
                required
                rows={2}
                placeholder="Tell potential mentees about your expertise and background..."
                className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Hour Fee (USD) */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400">Session Fee (USD / hr)</label>
                <input
                  type="number"
                  name="priceUSD"
                  defaultValue="50"
                  min="5"
                  max="1000"
                  required
                  className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800"
                />
              </div>

              {/* Supported NGO */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400">Default Supported NGO</label>
                <select
                  name="defaultNgoId"
                  required
                  className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-400 outline-none focus:border-zinc-800"
                >
                  <option value="">Select NGO partner...</option>
                  {ngos.map((ngo) => (
                    <option key={ngo.id} value={ngo.id}>
                      {ngo.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Indian Pro Bono Compliance Declaration */}
            <div className="rounded-xl border border-rose-950/30 bg-rose-950/10 p-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  value="true"
                  name="proBonoConsent"
                  required
                  className="mt-1 accent-rose-500"
                />
                <div className="flex-1">
                  <span className="text-sm font-semibold text-zinc-200 flex items-center gap-1">
                    Sign Indian Pro Bono Compliance Pact
                    <HelpCircle className="size-3 text-zinc-500" />
                  </span>
                  <p className="text-xs text-zinc-400 mt-1 leading-normal">
                    I declare that my sessions are hosted 100% pro bono as a volunteer. I agree that booking fees bypass my account and flow directly to the selected NGO, avoiding local GST/personal income tax implications.
                  </p>
                </div>
              </label>
            </div>
          </div>

          <div className="flex justify-between items-center gap-4">
            <button
              type="button"
              onClick={() => setPersona(null)}
              className="text-xs font-semibold text-zinc-500 hover:text-zinc-300 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 font-semibold text-white shadow hover:bg-rose-500 active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
            >
              {loading ? "Registering Mentor..." : "Onboard Mentor"}
              <ArrowRight className="size-4" />
            </button>
          </div>
        </form>
      )}

      {/* Step 2: NGO Form */}
      {persona === "NGO" && (
        <form onSubmit={handleNgoSubmit} className="space-y-6 relative z-10">
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white border-b border-zinc-900 pb-2">NGO Partner Registry</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400">NGO Organization Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Save the Earth Foundation"
                  className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400">NGO PAN (Tax ID)</label>
                <input
                  type="text"
                  name="taxId"
                  required
                  placeholder="e.g. AAATT1234A"
                  className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800 uppercase"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400">Section 80G Exemption ID</label>
                <input
                  type="text"
                  name="exemption80G"
                  required
                  placeholder="e.g. 80G/2026-27/005"
                  className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800 uppercase"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400">Section 12A Registration ID</label>
                <input
                  type="text"
                  name="registration12A"
                  required
                  placeholder="e.g. 12A/2026-27/012"
                  className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800 uppercase"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400">NITI Aayog Darpan Unique ID</label>
                <input
                  type="text"
                  name="darpanId"
                  required
                  placeholder="e.g. DL/2026/012345"
                  className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800 uppercase"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-zinc-400">Logo Icon / Emoji</label>
                <input
                  type="text"
                  name="logo"
                  defaultValue="🌱"
                  className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800 text-center"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400">NGO Focus & Mission Description</label>
              <textarea
                name="description"
                rows={2}
                required
                placeholder="Briefly explain the cause and demographics your NGO supports..."
                className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800"
              />
            </div>

            {/* FCRA Foreign Funding Compliance Toggle */}
            <div className="rounded-xl border border-emerald-950/30 bg-emerald-950/10 p-4 space-y-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  value="true"
                  name="acceptsInternational"
                  checked={acceptsFCRA}
                  onChange={(e) => setAcceptsFCRA(e.target.checked)}
                  className="mt-1 accent-emerald-500"
                />
                <div className="flex-1">
                  <span className="text-sm font-semibold text-zinc-200">
                    Accept International Donations (FCRA Registration)
                  </span>
                  <p className="text-xs text-zinc-500 mt-1 leading-normal">
                    Enable this checkbox if you wish to collect payments from overseas. Indian regulations require a valid Foreign Contribution Regulation Act registration.
                  </p>
                </div>
              </label>

              {/* Conditional FCRA Registration Number */}
              {acceptsFCRA && (
                <div className="space-y-4 pt-3 border-t border-zinc-950/60 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-zinc-400">FCRA Registration Number</label>
                    <input
                      type="text"
                      name="fcRegNumber"
                      required
                      placeholder="e.g. FCRA-094420124"
                      className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 placeholder-zinc-700 outline-none focus:border-zinc-800 uppercase"
                    />
                  </div>
                  
                  {/* Warning on bank account routing */}
                  <div className="rounded-lg border border-zinc-900 bg-zinc-950/70 p-3 flex items-start gap-2.5">
                    <Check className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                    <p className="text-[10px] text-zinc-400 leading-normal">
                      <strong>Foreign Bank Account Rule:</strong> International transactions will be routed exclusively to your designated SBI Main Branch, Sansad Marg, New Delhi account in accordance with central directives.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between items-center gap-4">
            <button
              type="button"
              onClick={() => setPersona(null)}
              className="text-xs font-semibold text-zinc-500 hover:text-zinc-300 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 font-semibold text-white shadow hover:bg-emerald-500 active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
            >
              {loading ? "Registering NGO..." : "Register NGO"}
              <ArrowRight className="size-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
