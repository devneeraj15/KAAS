"use server";

import { redirect } from "next/navigation";
import { appUrl } from "@/lib/env";
import { getSession, createSession, getMentor } from "@/lib/db-service";
import { getCurrentUser } from "@/lib/auth";
import { getStripe } from "@/lib/stripe";

export async function createCheckoutSession(sessionId: string): Promise<string> {
  const karmaSession = await getSession(sessionId);

  if (!karmaSession) {
    throw new Error("Karma session not found.");
  }

  if (karmaSession.status !== "PENDING") {
    throw new Error("Only pending Karma sessions can be paid.");
  }

  // Check if Stripe key is configured
  const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeSecretKey) {
    console.info("Stripe not configured. Falling back to checkout simulator.");
    return `/checkout/simulate?sessionId=${karmaSession.id}`;
  }

  try {
    const checkout = await getStripe().checkout.sessions.create({
      mode: "payment",
      client_reference_id: karmaSession.id,
      customer_email: karmaSession.mentee.email,
      success_url: appUrl(`/dashboard/mentee?checkout=success&session=${karmaSession.id}`),
      cancel_url: appUrl(`/dashboard/mentee?checkout=cancelled&session=${karmaSession.id}`),
      metadata: {
        sessionId: karmaSession.id,
        ngoId: karmaSession.ngoId,
        mentorId: karmaSession.mentorId,
        menteeId: karmaSession.menteeId
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: karmaSession.currency,
            unit_amount: karmaSession.priceCents,
            product_data: {
              name: `Karma mentorship with ${karmaSession.mentor.name || karmaSession.mentor.email}`,
              description: `Donation to ${karmaSession.ngo.name}`
            }
          }
        }
      ],
      payment_intent_data: {
        transfer_data: {
          destination: karmaSession.ngo.stripe_connect_id
        },
        metadata: {
          sessionId: karmaSession.id,
          ngoId: karmaSession.ngoId
        }
      }
    });

    if (!checkout.url) {
      throw new Error("Stripe did not return a Checkout URL.");
    }

    return checkout.url;
  } catch (error) {
    console.error("Stripe Checkout creation failed, falling back to simulator:", error);
    return `/checkout/simulate?sessionId=${karmaSession.id}`;
  }
}

export async function startCheckout(formData: FormData): Promise<void> {
  const sessionId = formData.get("sessionId");

  if (typeof sessionId !== "string") {
    throw new Error("Missing sessionId.");
  }

  const checkoutUrl = await createCheckoutSession(sessionId);
  redirect(checkoutUrl);
}

export async function bookMentorSession(formData: FormData): Promise<void> {
  const mentorId = formData.get("mentorId") as string;
  const ngoId = formData.get("ngoId") as string;
  const dateStr = formData.get("date") as string; // e.g. "2026-07-08"
  const slotStr = formData.get("slot") as string; // e.g. "14:00"
  const notes = formData.get("notes") as string;

  if (!mentorId || !ngoId || !dateStr || !slotStr) {
    throw new Error("Missing booking information. Please select date, slot, and NGO.");
  }

  const mentor = await getMentor(mentorId);
  if (!mentor) {
    throw new Error("Mentor not found.");
  }

  const mentee = await getCurrentUser();
  if (!mentee) {
    throw new Error("You must be logged in as a Mentee to book a session.");
  }

  if (mentee.role !== "MENTEE") {
    throw new Error("Only Mentees can book sessions. Switch your role to Mentee first.");
  }

  // Combine date and slot time
  const scheduledAt = new Date(`${dateStr}T${slotStr}:00.000Z`);

  // Create PENDING session
  const session = await createSession({
    mentorId,
    menteeId: mentee.id,
    ngoId,
    scheduledAt,
    priceCents: mentor.priceCents,
    currency: "usd",
    notes
  });

  // Start checkout and redirect
  const checkoutUrl = await createCheckoutSession(session.id);
  redirect(checkoutUrl);
}
