import { KaasError } from "../core/errors";
import { handleHostEvent, type Deps } from "../core/impact";
import type { HostAdapter } from "../core/ports";
import type { ImpactRecord } from "../core/types";
import { cardPage, cardSvg } from "./pages";

export interface ApiRequest {
  method: string;
  /** Path without query string, e.g. "/api/v1/events". */
  path: string;
  query: URLSearchParams;
  /** Lower-cased header names. */
  headers: Record<string, string | undefined>;
  rawBody: string;
}

export interface ApiResponse {
  status: number;
  headers: Record<string, string>;
  body: string;
}

export interface RouterOptions {
  deps: Deps;
  /** Authenticates server-to-server calls (webhook, pledges, booking lookup). */
  adapter: HostAdapter;
  /** Public origin of this service, used to build card and widget URLs. */
  baseUrl: string;
  /** Contents of the embeddable widget script. */
  widgetSource: string;
  /** Sites allowed to iframe the card page. "*" allows any (default; the card is public by design). */
  frameAncestors?: string;
}

const json = (status: number, data: unknown, extra: Record<string, string> = {}): ApiResponse => ({
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra },
  body: JSON.stringify(data)
});

const CORS = { "access-control-allow-origin": "*" };
const ID = /^imp_[a-f0-9]{32}$/;

export function createRouter(opts: RouterOptions) {
  const { deps, adapter, baseUrl } = opts;
  const cardUrl = (id: string) => `${baseUrl}/embed/impact/${id}`;

  const summary = (r: ImpactRecord) => ({
    impactId: r.id,
    status: r.status,
    payout: { id: r.payout.id, status: r.payout.status, amount: r.payout.amount.amount, currency: r.payout.amount.currency },
    ngo: { id: r.ngoId },
    meeting: r.meeting,
    cardUrl: cardUrl(r.id),
    cardImage: { expert: `${cardUrl(r.id)}/card.svg?as=expert`, attendee: `${cardUrl(r.id)}/card.svg?as=attendee` }
  });

  return async function route(req: ApiRequest): Promise<ApiResponse> {
    try {
      const { path } = req;
      const method = req.method === "HEAD" ? "GET" : req.method;

      if (method === "GET" && path === "/healthz") return json(200, { ok: true });

      // ---- Public, read-only, cross-origin friendly ----
      if (method === "GET" && path === "/api/v1/ngos") {
        const ngos = (await deps.ngos.list()).filter((n) => n.verified).map(({ payoutAccounts: _hidden, ...pub }) => pub);
        return json(200, { ngos }, CORS);
      }

      if (method === "GET" && path === "/embed/kaas-widget.js") {
        return { status: 200, headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "public, max-age=300", ...CORS }, body: opts.widgetSource };
      }

      const card = path.match(/^\/embed\/impact\/(imp_[a-f0-9]{32})(\/card\.svg)?$/);
      if (method === "GET" && card) {
        const record = await deps.store.getById(card[1]);
        if (!record) throw new KaasError("NOT_FOUND", 404, "Impact card not found.");
        const side = req.query.get("as") === "expert" ? "expert" : "attendee";
        if (card[2]) return { status: 200, headers: { "content-type": "image/svg+xml; charset=utf-8", "cache-control": "public, max-age=300", ...CORS }, body: cardSvg(record.cards[side]) };
        const csp = `frame-ancestors ${opts.frameAncestors ?? "*"}`;
        return { status: 200, headers: { "content-type": "text/html; charset=utf-8", "content-security-policy": csp, "cache-control": "no-store" }, body: cardPage(record, side, `${cardUrl(record.id)}/card.svg?as=${side}`) };
      }

      // ---- Server-to-server, signed ----
      if (method === "POST" && path === "/api/v1/events") {
        await adapter.verify({ headers: req.headers, rawBody: req.rawBody });
        const event = adapter.parse(parseJson(req.rawBody));
        if (event.platform !== req.headers["x-kaas-platform"]) throw new KaasError("INVALID_PAYLOAD", 400, "Body platform does not match X-KAAS-Platform header.");
        const record = await handleHostEvent(event, deps);
        return json(200, summary(record));
      }

      if (method === "PUT" && path === "/api/v1/pledges") {
        await adapter.verify({ headers: req.headers, rawBody: req.rawBody });
        const body = parseJson(req.rawBody) as { expertId?: unknown; ngoId?: unknown };
        const platform = req.headers["x-kaas-platform"]!;
        if (typeof body.expertId !== "string" || !body.expertId || typeof body.ngoId !== "string") throw new KaasError("INVALID_PAYLOAD", 400, "expertId and ngoId are required strings.");
        const ngo = await deps.ngos.get(body.ngoId);
        if (!ngo?.verified) throw new KaasError(ngo ? "NGO_NOT_VERIFIED" : "NGO_NOT_FOUND", 422, "NGO is not on the verified list.");
        await deps.store.setPledge(platform, body.expertId, ngo.id);
        return json(200, { platform, expertId: body.expertId, ngoId: ngo.id });
      }

      const lookup = path.match(/^\/api\/v1\/bookings\/([A-Za-z0-9_.:-]{1,120})$/);
      if (method === "GET" && lookup) {
        await adapter.verify({ headers: req.headers, rawBody: req.rawBody });
        const platform = req.headers["x-kaas-platform"]!;
        const record = (await deps.store.list({ platform })).find((r) => r.bookingId === lookup[1]);
        if (!record) throw new KaasError("NOT_FOUND", 404, "No impact record for that booking.");
        return json(200, summary(record));
      }

      return json(404, { error: { code: "NOT_FOUND", message: "No such route." } });
    } catch (e) {
      if (e instanceof KaasError) return json(e.status, { error: { code: e.code, message: e.message } });
      console.error("Unhandled API error:", e);
      return json(500, { error: { code: "INTERNAL", message: "Unexpected error." } });
    }
  };
}

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    throw new KaasError("INVALID_PAYLOAD", 400, "Body is not valid JSON.");
  }
}

export { ID as IMPACT_ID_PATTERN };
