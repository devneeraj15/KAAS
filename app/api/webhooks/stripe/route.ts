import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getSession, markSessionPaid, updateSessionZoom } from "@/lib/db-service";
import { getStripe } from "@/lib/stripe";
import { createZoomMeeting } from "@/lib/zoom";
import { sendSessionConfirmationEmails } from "@/lib/email";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return NextResponse.json({ error: "Missing Stripe webhook signature or secret." }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(await request.text(), signature, webhookSecret);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid Stripe webhook payload.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
  }

  return NextResponse.json({ received: true });
}

async function handleCheckoutCompleted(checkoutSession: Stripe.Checkout.Session): Promise<void> {
  const karmaSessionId = checkoutSession.metadata?.sessionId ?? checkoutSession.client_reference_id;

  if (!karmaSessionId) {
    throw new Error(`Stripe Checkout session ${checkoutSession.id} is missing Karma session metadata.`);
  }

  const existingSession = await getSession(karmaSessionId);

  if (!existingSession) {
    throw new Error(`Karma session ${karmaSessionId} was not found.`);
  }

  if (existingSession.status === "PAID" && existingSession.zoomLink && existingSession.zoomStartUrl) {
    return;
  }

  const paymentIntentId =
    typeof checkoutSession.payment_intent === "string"
      ? checkoutSession.payment_intent
      : checkoutSession.payment_intent?.id || `pi_webhook_${crypto.randomUUID().slice(0, 8)}`;

  // Mark session paid (updates database and increments mentor's karma points / NGO totals)
  const paidSession = await markSessionPaid(
    karmaSessionId,
    checkoutSession.id,
    paymentIntentId
  );

  // Generate Zoom meeting
  const meeting =
    paidSession.zoomLink && paidSession.zoomStartUrl
      ? {
          id: paidSession.zoomMeetingId ?? paidSession.id,
          topic: "Karma mentorship session",
          start_time: paidSession.scheduledAt.toISOString(),
          duration: Number(process.env.ZOOM_MEETING_DURATION_MINUTES ?? 60),
          join_url: paidSession.zoomLink,
          start_url: paidSession.zoomStartUrl
        }
      : await createZoomMeeting(paidSession.scheduledAt, {
          topic: `Karma session: ${paidSession.mentor.name || paidSession.mentor.email}`,
          agenda: `Mentorship session supporting ${paidSession.ngo.name}`
        });

  // Save zoom links in DB
  const sessionWithZoom = await updateSessionZoom(
    paidSession.id,
    meeting.join_url,
    meeting.start_url,
    String(meeting.id)
  );

  // Send email notifications
  const emailResults = await Promise.allSettled([
    sendSessionConfirmationEmails({
      session: sessionWithZoom,
      meeting: {
        join_url: meeting.join_url,
        start_url: meeting.start_url
      }
    })
  ]);

  emailResults.forEach((result) => {
    if (result.status === "rejected") {
      console.error("Failed to send Karma confirmation email.", result.reason);
    }
  });
}
