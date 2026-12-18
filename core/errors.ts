export type KaasErrorCode =
  | "UNAUTHORIZED"
  | "INVALID_PAYLOAD"
  | "NO_NGO_PLEDGE"
  | "NGO_NOT_FOUND"
  | "NGO_NOT_VERIFIED"
  | "NO_PAYOUT_ACCOUNT"
  | "PAYOUT_FAILED"
  | "MEETING_FAILED"
  | "NOT_FOUND";

/** An error with an HTTP-ish status so API routes can map it without guessing. */
export class KaasError extends Error {
  constructor(
    readonly code: KaasErrorCode,
    readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "KaasError";
  }
}
