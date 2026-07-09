"use server";

import { redirect } from "next/navigation";
import { markSessionPaid, updateSessionZoom } from "@/lib/db-service";
import { createZoomMeeting } from "@/lib/zoom";
import { sendSessionConfirmationEmails } from "@/lib/email";

export async function completeSimulationCheckout(formData: FormData) {
  const sessionId = formData.get("sessionId") as string;
  if (!sessionId) {
    throw new Error("Session ID is required for simulation checkout.");
  }

  // 1. Mark the session paid
  const paidSession = await markSessionPaid(
    sessionId,
    `cs_sim_${crypto.randomUUID()}`,
    `pi_sim_${crypto.randomUUID()}`
  );

  // 2. Generate Zoom meeting (with fallback if credentials are missing)
  let meeting;
  try {
    const accountId = process.env.ZOOM_ACCOUNT_ID;
    const clientId = process.env.ZOOM_CLIENT_ID;
    const clientSecret = process.env.ZOOM_CLIENT_SECRET;

    if (accountId && clientId && clientSecret) {
      meeting = await createZoomMeeting(paidSession.scheduledAt, {
        topic: `Karma session with ${paidSession.mentor.name || paidSession.mentor.email}`,
        agenda: `Mentorship session supporting ${paidSession.ngo.name}`
      });
    } else {
      throw new Error("Zoom environment credentials not configured.");
    }
  } catch (error) {
    console.info("Zoom credentials not set or Zoom API call failed. Generating mock Zoom links.", error);
    const mockMeetingId = Math.floor(Math.random() * 10000000000).toString();
    meeting = {
      id: mockMeetingId,
      topic: "Karma mentorship session",
      start_time: paidSession.scheduledAt.toISOString(),
      duration: 60,
      join_url: `https://zoom.us/j/${mockMeetingId}`,
      start_url: `https://zoom.us/s/${mockMeetingId}?zak=mock_token_` + crypto.randomUUID()
    };
  }

  // 3. Update session with Zoom links
  const sessionWithZoom = await updateSessionZoom(
    paidSession.id,
    meeting.join_url,
    meeting.start_url,
    meeting.id.toString()
  );

  // 4. Try sending confirmation emails
  try {
    await sendSessionConfirmationEmails({
      session: sessionWithZoom,
      meeting: {
        join_url: meeting.join_url,
        start_url: meeting.start_url
      }
    });
  } catch (emailError) {
    console.error("Failed to send session confirmation email:", emailError);
  }

  // 5. Redirect back to dashboard
  redirect(`/dashboard/mentee?checkout=success&session=${sessionId}`);
}
