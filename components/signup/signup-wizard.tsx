"use client";

import { useState } from "react";
import { handleMenteeSignUp, handleMentorSignUp, handleNgoSignUp } from "@/app/actions/signup-actions";
import { User, ShieldCheck, HeartHandshake, HelpCircle, ArrowRight, Check } from "lucide-react";

interface SignupWizardProps {
  ngos: Array<{ id: string; name: string }>;
}

export function SignupWizard({ ngos }: SignupWizardProps) {
  const [persona, setPersona] = useState<"MENTEE" | "MENTOR" | "NGO" | null>(null);
  const [claim80G, setClaim80G] = useState(false);
  const [acceptsFCRA, setAcceptsFCRA] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Form submit wrapper to handle loading and errors
  const handleFormSubmit = async (
    e: React.FormEvent<HTMLFormElement>,
    action: (formData: FormData) => Promise<void>
  ) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    
    try {
      const formData = new FormData(e.currentTarget);
      await action(formData);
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

      {/* Step 2: Form Display */}
      {persona !== null && (
        <div className="relative z-10">
          {/* Back button */}
          <button
            onClick={() => {
              setPersona(null);
              setError(null);
            }}
            className="text-xs text-zinc-500 hover:text-white mb-6 transition"
          >
            ← Change Role
          </button>

          {/* Mentee Form */}
          {persona === "MENTEE" && (
            <form onSubmit={(e) => handleFormSubmit(e, handleMenteeSignUp)} className="space-y-5">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-400">Full Name (as on PAN)</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="Peter Parker"
                    className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-400">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="peter@parker.com"
                    className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-400">Password</label>
                  <input
                    type="password"
                    name="password"
                    required
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                  />
                </div>

                {/* 80G Exemption checkbox */}
                <div className="rounded-xl border border-zinc-900 bg-zinc-950/30 p-4">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      name="claimTaxExemption"
                      value="true"
                      checked={claim80G}
                      onChange={(e) => setClaim80G(e.target.checked)}
                      className="mt-1 accent-violet-500"
                    />
                    <div className="flex-1 select-none">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-zinc-200">Claim 80G Tax Exemption (India)</span>
                        <div className="group relative">
                          <HelpCircle className="size-3.5 text-zinc-500 hover:text-zinc-300" />
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 rounded bg-zinc-900 p-2 text-[10px] text-zinc-400 leading-normal hidden group-hover:block border border-zinc-800 shadow-2xl z-50">
                            Required under Section 80G to let the NGO issue a valid Form 10BE tax receipt.
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-zinc-500 mt-1 leading-normal">
                        Check this if you are an Indian taxpayer and want to deduct 50% of the session fee.
                      </p>
                    </div>
                  </label>

                  {/* Sliding PAN inputs */}
                  {claim80G && (
                    <div className="mt-4 pt-4 border-t border-zinc-900/80 space-y-4 animate-fadeIn">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-zinc-400">PAN Number (Format: ABCDE1234F)</label>
                        <input
                          type="text"
                          name="pan"
                          required={claim80G}
                          pattern="^[A-Za-z]{5}[0-9]{4}[A-Za-z]{1}$"
                          placeholder="ABCDE1234F"
                          className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800 uppercase"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-zinc-400">Postal Address (as per PAN)</label>
                        <textarea
                          name="address"
                          required={claim80G}
                          rows={2}
                          placeholder="Full address required for tax receipts..."
                          className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 font-semibold text-white shadow-lg hover:brightness-110 active:scale-[0.98] transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Registering..." : "Complete Signup"}
                <ArrowRight className="size-4" />
              </button>
            </form>
          )}

          {/* Mentor Form */}
          {persona === "MENTOR" && (
            <form onSubmit={(e) => handleFormSubmit(e, handleMentorSignUp)} className="space-y-5">
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-zinc-400">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      required
                      placeholder="Sarah Connor"
                      className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-zinc-400">Professional Title</label>
                    <input
                      type="text"
                      name="title"
                      required
                      placeholder="Staff Software Engineer"
                      className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-400">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="sarah@karma.local"
                    className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-400">Password</label>
                  <input
                    type="password"
                    name="password"
                    required
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-400">Biography</label>
                  <textarea
                    name="bio"
                    rows={2}
                    placeholder="Brief professional background and focus areas for mentees..."
                    className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Default NGO Picker */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-zinc-400">Default Target NGO</label>
                    <select
                      name="defaultNgoId"
                      required
                      className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                    >
                      {ngos.map((ngo) => (
                        <option key={ngo.id} value={ngo.id} className="bg-zinc-950 text-zinc-200">
                          {ngo.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Rate selector */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-zinc-400">Session Booking Rate (USD)</label>
                    <select
                      name="priceUSD"
                      required
                      className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                    >
                      <option value="50">$50 / Session</option>
                      <option value="100">$100 / Session</option>
                      <option value="150">$150 / Session</option>
                      <option value="250">$250 / Session</option>
                    </select>
                  </div>
                </div>

                {/* Volunteer pact checkbox */}
                <div className="rounded-xl border border-zinc-900 bg-zinc-950/30 p-4">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      name="proBonoConsent"
                      value="true"
                      required
                      className="mt-1 accent-rose-500"
                    />
                    <div className="flex-1 select-none">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-zinc-200">Indian Volunteer Regulations Pact</span>
                        <div className="group relative">
                          <HelpCircle className="size-3.5 text-zinc-500 hover:text-zinc-300" />
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 rounded bg-zinc-900 p-2 text-[10px] text-zinc-400 leading-normal hidden group-hover:block border border-zinc-800 shadow-2xl z-50">
                            Ensures compliance under the Income Tax Act that session fees are routed as a direct donation from mentee to NGO, generating no income or GST liabilities for you.
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-zinc-500 mt-1 leading-normal">
                        I agree that 100% of the session fee is paid directly by the mentee to the NGO. I am volunteering my time pro bono and will not receive any financial compensation.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-500 px-6 font-semibold text-white shadow-lg hover:brightness-110 active:scale-[0.98] transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Registering..." : "Complete Signup"}
                <ArrowRight className="size-4" />
              </button>
            </form>
          )}

          {/* NGO Form */}
          {persona === "NGO" && (
            <form onSubmit={(e) => handleFormSubmit(e, handleNgoSignUp)} className="space-y-5">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-400">NGO Legal Name (as per registration)</label>
                  <input
                    type="text"
                    name="name"
                    required
                    placeholder="Bright Futures Foundation"
                    className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-zinc-400">Organization PAN (Tax ID)</label>
                    <input
                      type="text"
                      name="taxId"
                      required
                      placeholder="AAATB1234C"
                      className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800 uppercase"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-zinc-400">NITI Aayog Darpan ID</label>
                    <input
                      type="text"
                      name="darpanId"
                      required
                      placeholder="KA/2026/0123456"
                      className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-zinc-400">Section 80G Exemption ID</label>
                    <input
                      type="text"
                      name="exemption80G"
                      required
                      placeholder="80G/EXEMPT/12345"
                      className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-zinc-400">Section 12A Registration Number</label>
                    <input
                      type="text"
                      name="registration12A"
                      required
                      placeholder="12A/REG/67890"
                      className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-400">Mission Description</label>
                  <textarea
                    name="description"
                    rows={2}
                    placeholder="Briefly state your organization's mission and how donations are utilized..."
                    className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                  />
                </div>

                {/* FCRA Toggle */}
                <div className="rounded-xl border border-zinc-900 bg-zinc-950/30 p-4">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      name="acceptsInternational"
                      value="true"
                      checked={acceptsFCRA}
                      onChange={(e) => setAcceptsFCRA(e.target.checked)}
                      className="mt-1 accent-emerald-500"
                    />
                    <div className="flex-1 select-none">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-zinc-200">FCRA Compliance (International Donations)</span>
                        <div className="group relative">
                          <HelpCircle className="size-3.5 text-zinc-500 hover:text-zinc-300" />
                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 rounded bg-zinc-900 p-2 text-[10px] text-zinc-400 leading-normal hidden group-hover:block border border-zinc-800 shadow-2xl z-50">
                            Required under FCRA rules for Indian NGOs receiving payments from foreign clients/cards. Must route to designated State Bank of India account.
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-zinc-500 mt-1 leading-normal">
                        Check this if you want to allow international mentees to book sessions.
                      </p>
                    </div>
                  </label>

                  {acceptsFCRA && (
                    <div className="mt-4 pt-4 border-t border-zinc-900/80 space-y-4 animate-fadeIn">
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-zinc-400">FCRA Registration Number</label>
                        <input
                          type="text"
                          name="fcraRegNumber"
                          required={acceptsFCRA}
                          placeholder="FCRA-REG-987654321"
                          className="w-full rounded-xl border border-zinc-900 bg-zinc-950/60 p-3 text-sm text-zinc-200 outline-none focus:border-zinc-800"
                        />
                      </div>
                      <div className="rounded-lg bg-zinc-900/40 p-3 border border-zinc-850 text-[10px] text-zinc-500 leading-relaxed">
                        ⚠️ **FCRA Bank Routing Alert**: Per central regulations, all incoming foreign currency transfers will be locked to routing via SBI Main Branch, New Delhi, linked to your Stripe account.
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Stripe connected onboarding notice */}
              <div className="rounded-xl border border-emerald-950/40 bg-emerald-950/10 p-4 text-xs text-emerald-300/80 flex items-center gap-2">
                <Check className="size-4 text-emerald-400 shrink-0" />
                <span>On complete, you will be redirected to Stripe Connect KYC verification.</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-6 font-semibold text-white shadow-lg hover:brightness-110 active:scale-[0.98] transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Onboarding..." : "Register & Onboard Stripe"}
                <ArrowRight className="size-4" />
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
