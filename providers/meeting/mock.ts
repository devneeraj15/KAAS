import type { MeetingProvider } from "../../core/ports";
import type { MeetingInfo } from "../../core/types";

/** Generates a plausible-looking link without calling anyone. Demo and fallback only. */
export class MockMeetingProvider implements MeetingProvider {
  readonly id = "mock";

  async create(): Promise<MeetingInfo> {
    const id = String(Math.floor(1e9 + Math.random() * 9e9));
    return { id, joinUrl: `https://zoom.us/j/${id}`, hostUrl: `https://zoom.us/s/${id}?zak=mock_token_${Math.random().toString(36).slice(2)}` };
  }
}
