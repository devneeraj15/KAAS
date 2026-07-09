import "server-only";
import type { ZoomMeeting } from "@/lib/zoom";

type SessionConfirmation = {
  session: {
    scheduledAt: Date;
    zoomLink: string | null;
    zoomStartUrl: string | null;
    mentor: { email: string };
    mentee: { email: string };
    ngo: { name: string };
  };
  meeting: Pick<ZoomMeeting, "join_url" | "start_url">;
};

type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

function formatSessionTime(date: Date): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "UTC"
  }).format(date);
}

async function sendEmail(message: EmailMessage): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "Karma <bookings@example.com>";

  if (!apiKey) {
    console.info("Email provider not configured. Confirmation email:", message);
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to: message.to,
      subject: message.subject,
      html: message.html,
      text: message.text
    })
  });

  if (!response.ok) {
    throw new Error(`Email send failed: ${response.status} ${await response.text()}`);
  }
}

export async function sendSessionConfirmationEmails({
  session,
  meeting
}: SessionConfirmation): Promise<void> {
  const scheduledFor = formatSessionTime(session.scheduledAt);
  const joinUrl = meeting.join_url || session.zoomLink;
  const startUrl = meeting.start_url || session.zoomStartUrl;

  if (!joinUrl || !startUrl) {
    throw new Error("Cannot send session confirmation email without Zoom URLs.");
  }

  await Promise.all([
    sendEmail({
      to: session.mentee.email,
      subject: "Your Karma session is confirmed",
      text: `Your mentorship session is confirmed for ${scheduledFor}. Join Zoom: ${joinUrl}`,
      html: `<p>Your mentorship session is confirmed for <strong>${scheduledFor}</strong>.</p><p><a href="${joinUrl}">Join the Zoom meeting</a></p><p>Your donation supports ${session.ngo.name}.</p>`
    }),
    sendEmail({
      to: session.mentor.email,
      subject: "Your Karma mentorship is booked",
      text: `Your mentorship session is confirmed for ${scheduledFor}. Start Zoom: ${startUrl}`,
      html: `<p>Your mentorship session is confirmed for <strong>${scheduledFor}</strong>.</p><p><a href="${startUrl}">Start the Zoom meeting</a></p><p>The session supports ${session.ngo.name}.</p>`
    })
  ]);
}
