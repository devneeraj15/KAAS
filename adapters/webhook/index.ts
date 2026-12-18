import { createHmac, timingSafeEqual } from "node:crypto";
import { KaasError } from "../../core/errors";
import type { HostAdapter } from "../../core/ports";
import type { HostEvent } from "../../core/types";
import { parseBookingPaid } from "./parse";

export { parseBookingPaid };

/**
 * Generic webhook adapter: any platform can integrate by POSTing the documented
 * JSON (see docs/webhook.md) with an HMAC signature. No platform-specific code.
 *
 * Headers:
 *   X-KAAS-Platform:  your platform id (lowercase letters, digits, dashes)
 *   X-KAAS-Signature: t=<unix seconds>,v1=<hex HMAC-SHA256 of `${t}.${rawBody}`>
 */
export const SIGNATURE_TOLERANCE_SECONDS = 300;

export function sign(secret: string, rawBody: string, timestamp = Math.floor(Date.now() / 1000)): string {
  const mac = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  return `t=${timestamp},v1=${mac}`;
}

export class GenericWebhookAdapter implements HostAdapter {
  readonly id = "webhook";

  constructor(
    /** Returns the shared secret for a platform id, or undefined if unknown. */
    private readonly secretFor: (platform: string) => string | undefined,
    private readonly nowSeconds: () => number = () => Math.floor(Date.now() / 1000)
  ) {}

  verify({ headers, rawBody }: { headers: Record<string, string | undefined>; rawBody: string }): void {
    const platform = headers["x-kaas-platform"];
    const header = headers["x-kaas-signature"];
    const secret = platform ? this.secretFor(platform) : undefined;
    if (!platform || !header || !secret) throw new KaasError("UNAUTHORIZED", 401, "Missing or unknown platform or signature.");

    const parts = Object.fromEntries(header.split(",").map((p) => p.trim().split("=", 2) as [string, string]));
    const t = Number(parts.t);
    if (!Number.isFinite(t) || !parts.v1) throw new KaasError("UNAUTHORIZED", 401, "Malformed signature header.");
    if (Math.abs(this.nowSeconds() - t) > SIGNATURE_TOLERANCE_SECONDS) throw new KaasError("UNAUTHORIZED", 401, "Signature timestamp outside tolerance.");

    const expected = Buffer.from(createHmac("sha256", secret).update(`${t}.${rawBody}`).digest("hex"));
    const given = Buffer.from(parts.v1);
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) throw new KaasError("UNAUTHORIZED", 401, "Signature mismatch.");
  }

  parse(payload: unknown): HostEvent {
    return parseBookingPaid(payload);
  }
}
