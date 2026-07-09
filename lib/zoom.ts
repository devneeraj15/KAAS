import "server-only";
import { requiredEnv } from "@/lib/env";

export type ZoomMeeting = {
  id: number | string;
  topic: string;
  start_time: string;
  duration: number;
  join_url: string;
  start_url: string;
  password?: string;
};

type CreateZoomMeetingOptions = {
  topic?: string;
  agenda?: string;
  durationMinutes?: number;
};

async function getZoomAccessToken(): Promise<string> {
  const accountId = requiredEnv("ZOOM_ACCOUNT_ID");
  const clientId = requiredEnv("ZOOM_CLIENT_ID");
  const clientSecret = requiredEnv("ZOOM_CLIENT_SECRET");
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const params = new URLSearchParams({
    grant_type: "account_credentials",
    account_id: accountId
  });

  const response = await fetch(`https://zoom.us/oauth/token?${params.toString()}`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Zoom OAuth failed: ${response.status} ${await response.text()}`);
  }

  const token = (await response.json()) as { access_token?: string };

  if (!token.access_token) {
    throw new Error("Zoom OAuth response did not include an access token.");
  }

  return token.access_token;
}

export async function createZoomMeeting(
  startTime: Date,
  options: CreateZoomMeetingOptions = {}
): Promise<ZoomMeeting> {
  const accessToken = await getZoomAccessToken();
  const hostUserId = process.env.ZOOM_HOST_USER_ID ?? "me";
  const duration = options.durationMinutes ?? Number(process.env.ZOOM_MEETING_DURATION_MINUTES ?? 60);
  const topic = options.topic ?? "Karma mentorship session";

  const response = await fetch(
    `https://api.zoom.us/v2/users/${encodeURIComponent(hostUserId)}/meetings`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        topic,
        type: 2,
        start_time: startTime.toISOString(),
        duration,
        agenda: options.agenda ?? "Mentorship session booked through Karma.",
        settings: {
          approval_type: 0,
          join_before_host: false,
          meeting_authentication: false,
          waiting_room: true
        }
      }),
      cache: "no-store"
    }
  );

  if (!response.ok) {
    throw new Error(`Zoom meeting creation failed: ${response.status} ${await response.text()}`);
  }

  const meeting = (await response.json()) as ZoomMeeting;

  if (!meeting.join_url || !meeting.start_url) {
    throw new Error("Zoom meeting response did not include both join_url and start_url.");
  }

  return meeting;
}
