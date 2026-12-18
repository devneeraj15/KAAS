import "server-only";
import type { MeetingProvider } from "../../core/ports";
import type { MeetingInfo } from "../../core/types";
import { createZoomMeeting } from "../../lib/zoom";

/** Zoom Server-to-Server OAuth (see .env.example). Not exercised against Zoom in this repo's checks. */
export class ZoomMeetingProvider implements MeetingProvider {
  readonly id = "zoom";

  async create(input: Parameters<MeetingProvider["create"]>[0]): Promise<MeetingInfo> {
    const m = await createZoomMeeting(input.startsAt, {
      topic: input.title,
      agenda: input.agenda,
      durationMinutes: input.durationMins
    });
    return { id: String(m.id), joinUrl: m.join_url, hostUrl: m.start_url };
  }
}
