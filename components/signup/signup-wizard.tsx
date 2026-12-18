"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, Check, Globe2, HeartHandshake, ReceiptText, Sparkles, Users } from "lucide-react";
import { clientCreateNgo, clientCreateUser } from "@/lib/client-db";
import { setActiveUserIdClient, setMockRoleClient } from "@/lib/auth";
import { BRAND, VOCAB } from "@/lib/kaas-config";
import { cn } from "@/lib/cn";
import { Badge, Button, Card, Field, Input, Select, Textarea } from "@/components/ui";
import { useViewer } from "@/components/layout/app-shell";

type Persona = "MENTEE" | "MENTOR" | "NGO";

interface SignupWizardProps {
  ngos: Array<{ id: string; name: string; logo?: string }>;
  initialPersona?: Persona | null;
}

const PERSONAS: Array<{ id: Persona; title: string; body: string; icon: typeof Sparkles; tone: string; badge?: string }> = [
  {
    id: "MENTOR",
    title: `I'm ${VOCAB.expert === "expert" ? "an" : "a"} ${VOCAB.expert}`,
    body: "Pledge your session earnings to a cause and get an impact badge on your page.",
    icon: Sparkles,
    tone: "bg-peach text-peach-ink",
    badge: "Most popular"
  },
  {
    id: "MENTEE",
    title: "I want to book",
    body: `Learn from top ${VOCAB.experts}. 100% of what you pay funds a verified cause.`,
    icon: Users,
    tone: "bg-mint text-mint-ink"
  },
  {
    id: "NGO",
    title: "I represent an NGO",
    body: `Get verified and start receiving funds from ${VOCAB.expert} sessions.`,
    icon: HeartHandshake,
    tone: "bg-lavender text-lavender-ink"
  }
];

export function SignupWizard({ ngos, initialPersona = null }: SignupWizardProps) {
  const router = useRouter();
  const viewer = useViewer();
  const [persona, setPersona] = useState<Persona | null>(initialPersona);
  const [claim80G, setClaim80G] = useState(false);
  const [acceptsFCRA, setAcceptsFCRA] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const choose = (p: Persona | null) => {
    setError(null);
    setPersona(p);
  };

  // Client-Side Signup Handlers
  const handleMenteeSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const name = formData.get("name") as string;
      const email = formData.get("email") as string;
      const claimTaxExemption = formData.get("claimTaxExemption") === "true";
      const pan = formData.get("pan") as string;

      if (!name || !email) {
        throw new Error("Add your name and email to continue.");
      }

      if (claimTaxExemption) {
        if (!pan) {
          throw new Error("PAN is required to claim Section 80G tax deductions.");
        }
        // Simple PAN Validation Regex: 5 letters, 4 numbers, 1 letter
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        if (!panRegex.test(pan.toUpperCase())) {
          throw new Error("That PAN doesn't look right. It should look like ABCDE1234F.");
        }
      }

      const newUser = clientCreateUser({ email, role: "MENTEE", name, priceCents: 0 });

      setMockRoleClient("MENTEE");
      setActiveUserIdClient(newUser.id, "MENTEE");
      viewer.refresh();
      router.push("/mentors");
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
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
      const title = formData.get("title") as string;
      const bio = formData.get("bio") as string;
      const priceINR = parseFloat((formData.get("priceINR") as string) || "999");
      const defaultNgoId = formData.get("defaultNgoId") as string;
      const proBonoConsent = formData.get("proBonoConsent") === "true";

      if (!name || !email || !defaultNgoId) {
        throw new Error("Add your name, email and a cause to continue.");
      }

      if (!proBonoConsent) {
        throw new Error("Please confirm that 100% of these session fees go to your cause.");
      }

      const priceCents = Math.round(priceINR * 100);

      const newUser = clientCreateUser({ email, role: "MENTOR", name, title, bio, defaultNgoId, priceCents });

      setMockRoleClient("MENTOR");
      setActiveUserIdClient(newUser.id, "MENTOR");
      viewer.refresh();
      router.push("/dashboard/mentor");
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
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
      const logo = (formData.get("logo") as string) || "🏢";
      const acceptsInternational = formData.get("acceptsInternational") === "true";
      const fcraRegNumber = formData.get("fcraRegNumber") as string;

      if (!name || !taxId || !exemption80G || !registration12A || !darpanId) {
        throw new Error("Fill in all the registration details so we can verify your NGO.");
      }

      if (acceptsInternational && !fcraRegNumber) {
        throw new Error("An FCRA registration number is required to accept international donations.");
      }

      clientCreateNgo({
        name,
        tax_id: taxId.toUpperCase(),
        stripe_connect_id: `acct_sim_${crypto.randomUUID().slice(0, 8)}`,
        description: description || "Verified NGO dedicated to social impact.",
        logo
      });

      router.push("/ngos");
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  /* ---------------- Step 1: choose ---------------- */
  if (!persona) {
    return (
      <div className="mx-auto w-full max-w-3xl">
        <div className="mb-8 text-center">
          <Badge tone="coral" className="gap-1.5">
            <Sparkles className="size-3" /> Set up {BRAND.module}
          </Badge>
          <h1 className="mt-4 text-[28px] font-bold leading-tight text-ink sm:text-[36px]">How will you use {BRAND.module}?</h1>
          <p className="mx-auto mt-2 max-w-md text-[15px] text-muted">Takes under a minute. You can change this any time.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {PERSONAS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => choose(p.id)}
              className="group relative flex flex-col rounded-card border border-line bg-canvas p-5 text-left transition-[transform,box-shadow,border-color] duration-300 ease-soft hover:-translate-y-0.5 hover:border-ink hover:shadow-lift cursor-pointer"
            >
              {p.badge && (
                <Badge tone="coral" size="xs" className="absolute right-4 top-4">
                  {p.badge}
                </Badge>
              )}
              <span className={cn("inline-flex size-11 items-center justify-center rounded-full", p.tone)}>
                <p.icon className="size-5" />
              </span>
              <span className="mt-4 text-base font-bold text-ink">{p.title}</span>
              <span className="mt-1 flex-1 text-[13px] leading-relaxed text-muted">{p.body}</span>
              <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-ink">
                Continue <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  /* ---------------- Step 2: details ---------------- */
  const meta = PERSONAS.find((p) => p.id === persona)!;
  const errorBox = error && (
    <p className="flex items-start gap-2 rounded-control bg-[#fdecec] px-3.5 py-3 text-[13px] font-medium text-danger" role="alert">
      <AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
    </p>
  );

  return (
    <div className="mx-auto w-full max-w-xl">
      <button
        type="button"
        onClick={() => choose(null)}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-ink cursor-pointer"
      >
        <ArrowLeft className="size-4" /> Back
      </button>

      <div className="mb-6 flex items-center gap-3">
        <span className={cn("inline-flex size-11 items-center justify-center rounded-full", meta.tone)}>
          <meta.icon className="size-5" />
        </span>
        <div>
          <p className="text-xs font-semibold text-muted">Step 2 of 2</p>
          <h1 className="text-[22px] font-bold text-ink sm:text-[26px]">
            {persona === "MENTOR" ? `Turn on ${BRAND.module}` : persona === "MENTEE" ? "Create your profile" : "Register your NGO"}
          </h1>
        </div>
      </div>

      <Card padding="lg">
        {persona === "MENTEE" && (
          <form onSubmit={handleMenteeSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name">{(id) => <Input id={id} name="name" required placeholder="e.g. Ishaan Verma" autoComplete="name" />}</Field>
              <Field label="Email">{(id) => <Input id={id} name="email" type="email" required placeholder="you@example.com" autoComplete="email" />}</Field>
            </div>

            <Toggle
              name="claimTaxExemption"
              checked={claim80G}
              onChange={setClaim80G}
              icon={<ReceiptText className="size-4" />}
              title="I want an 80G tax receipt"
              body="Donations to registered NGOs qualify for a deduction under Section 80G."
            />
            {claim80G && (
              <div className="grid gap-4 rounded-control bg-cream p-4 animate-fade-up">
                <Field label="PAN" hint="Printed on your receipt. Format: ABCDE1234F">
                  {(id) => <Input id={id} name="pan" placeholder="ABCDE1234F" className="uppercase" maxLength={10} />}
                </Field>
                <Field label="Address for receipts">{(id) => <Textarea id={id} name="address" rows={2} placeholder="Your address in India" />}</Field>
              </div>
            )}

            {errorBox}
            <Button type="submit" size="lg" block disabled={loading}>
              {loading ? "Creating profile…" : `Create profile & browse ${VOCAB.experts}`}
            </Button>
          </form>
        )}

        {persona === "MENTOR" && (
          <form onSubmit={handleMentorSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Display name">{(id) => <Input id={id} name="name" required placeholder="e.g. Aditi Rao" autoComplete="name" />}</Field>
              <Field label="Email">{(id) => <Input id={id} name="email" type="email" required placeholder="you@example.com" autoComplete="email" />}</Field>
            </div>
            <Field label="Headline">{(id) => <Input id={id} name="title" placeholder="e.g. Senior PM · Fintech" />}</Field>
            <Field label="About you" hint="Shown on your booking page.">
              {(id) => <Textarea id={id} name="bio" rows={3} placeholder="What can people learn from a session with you?" />}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Session price (₹)" hint="All of it goes to your cause.">
                {(id) => <Input id={id} name="priceINR" type="number" min={99} step={1} defaultValue={999} inputMode="numeric" />}
              </Field>
              <Field label="Cause to support">
                {(id) => (
                  <Select id={id} name="defaultNgoId" required defaultValue="">
                    <option value="" disabled>
                      Pick a verified NGO
                    </option>
                    {ngos.map((ngo) => (
                      <option key={ngo.id} value={ngo.id}>
                        {ngo.logo ? `${ngo.logo} ` : ""}
                        {ngo.name}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </div>
            <Toggle
              name="proBonoConsent"
              icon={<HeartHandshake className="size-4" />}
              title="100% of these session fees go to my cause"
              body="You don't keep any of the fee. It settles straight to the NGO through Stripe Connect."
            />
            {errorBox}
            <Button type="submit" size="lg" block disabled={loading}>
              {loading ? `Turning on ${BRAND.module}…` : `Turn on ${BRAND.module}`}
            </Button>
          </form>
        )}

        {persona === "NGO" && (
          <form onSubmit={handleNgoSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-[1fr_96px]">
              <Field label="Organisation name">{(id) => <Input id={id} name="name" required placeholder="e.g. Akshar Learning Trust" />}</Field>
              <Field label="Emoji">{(id) => <Input id={id} name="logo" placeholder="📚" maxLength={4} className="text-center text-lg" />}</Field>
            </div>
            <Field label="What you do" hint="One or two sentences. Shown on your cause card.">
              {(id) => <Textarea id={id} name="description" rows={2} placeholder="e.g. Foundational literacy for children in rural Maharashtra" />}
            </Field>
            <div className="rounded-control border border-line p-4">
              <p className="mb-3 text-[13px] font-bold text-ink">Verification</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="NGO PAN">{(id) => <Input id={id} name="taxId" required placeholder="AAATT1234A" className="uppercase" />}</Field>
                <Field label="80G exemption ID">{(id) => <Input id={id} name="exemption80G" required placeholder="80G/2026-27/005" />}</Field>
                <Field label="12A registration ID">{(id) => <Input id={id} name="registration12A" required placeholder="12A/2026-27/012" />}</Field>
                <Field label="NGO Darpan ID">{(id) => <Input id={id} name="darpanId" required placeholder="MH/2026/0123456" />}</Field>
              </div>
            </div>
            <Toggle
              name="acceptsInternational"
              checked={acceptsFCRA}
              onChange={setAcceptsFCRA}
              icon={<Globe2 className="size-4" />}
              title="Accept donations from outside India"
              body="Needs a valid FCRA registration."
            />
            {acceptsFCRA && (
              <Field label="FCRA registration number" className="animate-fade-up">
                {(id) => <Input id={id} name="fcraRegNumber" placeholder="e.g. 083780123" />}
              </Field>
            )}
            {errorBox}
            <Button type="submit" size="lg" block disabled={loading}>
              {loading ? "Submitting…" : "Submit for verification"}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}

/** Checkbox styled as a selectable card. Submits "true" under `name` when checked. */
function Toggle({
  name,
  title,
  body,
  icon,
  checked,
  onChange
}: {
  name: string;
  title: string;
  body: string;
  icon: ReactNode;
  checked?: boolean;
  onChange?: (v: boolean) => void;
}) {
  const [internal, setInternal] = useState(false);
  const on = checked ?? internal;
  const set = (v: boolean) => (onChange ? onChange(v) : setInternal(v));
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start gap-3 rounded-control border p-4 transition-[border-color,background-color] duration-200",
        on ? "border-ink bg-cream" : "border-line hover:border-line-strong"
      )}
    >
      <input type="checkbox" name={name} value="true" checked={on} onChange={(e) => set(e.target.checked)} className="peer sr-only" />
      <span
        className={cn(
          "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors peer-focus-visible:shadow-focus",
          on ? "border-ink bg-ink text-white" : "border-line-strong bg-canvas"
        )}
        aria-hidden
      >
        {on && <Check className="size-3.5" strokeWidth={3} />}
      </span>
      <span className="flex-1">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          <span className="text-subtle">{icon}</span>
          {title}
        </span>
        <span className="mt-0.5 block text-[13px] leading-relaxed text-muted">{body}</span>
      </span>
    </label>
  );
}
