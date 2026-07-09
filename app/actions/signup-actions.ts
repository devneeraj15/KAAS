"use server";

import { redirect } from "next/navigation";
import { createUser, createNgo } from "@/lib/db-service";
import { setMockRole } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function handleMenteeSignUp(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const claimTaxExemption = formData.get("claimTaxExemption") === "true";
  const pan = formData.get("pan") as string;
  const address = formData.get("address") as string;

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

  // Create user
  await createUser({
    email,
    role: "MENTEE",
    name,
    priceCents: 0
  });

  // Set active persona cookie
  await setMockRole("MENTEE");

  revalidatePath("/");
  redirect("/dashboard/mentee");
}

export async function handleMentorSignUp(formData: FormData) {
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

  // Create user
  await createUser({
    email,
    role: "MENTOR",
    name,
    title,
    bio,
    defaultNgoId,
    priceCents
  });

  // Set active persona cookie
  await setMockRole("MENTOR");

  revalidatePath("/");
  redirect("/dashboard/mentor");
}

export async function handleNgoSignUp(formData: FormData) {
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

  // Create NGO (Stripe connect ID will be generated as mock or custom connect flow link)
  await createNgo({
    name,
    tax_id: taxId.toUpperCase(),
    stripe_connect_id: `acct_sim_${crypto.randomUUID().slice(0, 8)}`,
    description: description || "Verified NGO dedicated to social impact.",
    logo
  });

  revalidatePath("/");
  redirect("/ngos");
}
