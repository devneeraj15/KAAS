import type { HostEvent } from "../../core/types";

/**
 * EXAMPLE ADAPTER: the "creator / follower / service" shape.
 *
 * KAAS began as a module inside a creator-booking product, and its prototype
 * data model (handle, serviceTitle, creator, follower, price in paise) is kept
 * here as a worked example of mapping a platform's own shapes onto core types.
 * Topmate has not published a webhook contract that this repo relies on, so
 * the field names below are the prototype's, not a documented Topmate API.
 * Copy this file, rename the fields to the platform's real payload, and
 * implement `HostAdapter` in adapters/<your-platform>/ to add a platform.
 */

export interface CreatorServiceBooking {
  id: string;
  /** Platform's payment/order id. */
  paymentId: string;
  creator: { id: string; name: string; email?: string; handle?: string; pledgedNgoId?: string };
  follower: { id?: string; name?: string; email: string };
  serviceTitle?: string;
  scheduledAt: string | Date;
  durationMins: number;
  /** Price in paise/cents. */
  priceMinor: number;
  currency: string;
  meetingUrl?: string | null;
}

export const TOPMATE_STYLE_PLATFORM_ID = "creator-platform";

export function fromCreatorServiceBooking(b: CreatorServiceBooking, platform = TOPMATE_STYLE_PLATFORM_ID): HostEvent {
  const startsAt = b.scheduledAt instanceof Date ? b.scheduledAt.toISOString() : new Date(b.scheduledAt).toISOString();
  return {
    platform,
    occurredAt: new Date().toISOString(),
    booking: {
      id: b.id,
      title: b.serviceTitle,
      startsAt,
      durationMins: b.durationMins,
      meetingUrl: b.meetingUrl ?? undefined,
      expert: { id: b.creator.id, name: b.creator.name, email: b.creator.email, handle: b.creator.handle, ngoId: b.creator.pledgedNgoId },
      attendee: { id: b.follower.id, name: b.follower.name, email: b.follower.email }
    },
    payment: { id: b.paymentId, amount: { amount: b.priceMinor, currency: b.currency.toLowerCase() } }
  };
}
