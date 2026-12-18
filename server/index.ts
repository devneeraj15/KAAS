import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { GenericWebhookAdapter } from "../adapters/webhook";
import { createDepsFromEnv } from "../providers";
import { createRouter } from "./router";

/**
 * Standalone KAAS API + embed server (no Next.js, no framework).
 *
 *   npm run api            # PORT=8787 by default
 *
 * Env: see providers/index.ts, plus
 *   KAAS_WEBHOOK_SECRET        shared secret for every platform, or
 *   KAAS_WEBHOOK_SECRETS       JSON map {"platform-id":"secret"} (takes precedence)
 *   KAAS_PUBLIC_URL            public origin used in card URLs (default http://localhost:PORT)
 *   KAAS_FRAME_ANCESTORS       who may iframe the card page (default "*")
 */
const MAX_BODY = 256 * 1024;

function secretResolver(env: NodeJS.ProcessEnv) {
  const map: Record<string, string> = env.KAAS_WEBHOOK_SECRETS ? JSON.parse(env.KAAS_WEBHOOK_SECRETS) : {};
  return (platform: string) => map[platform] ?? env.KAAS_WEBHOOK_SECRET;
}

async function main() {
  const port = Number(process.env.PORT ?? 8787);
  const secretFor = secretResolver(process.env);
  if (!process.env.KAAS_WEBHOOK_SECRET && !process.env.KAAS_WEBHOOK_SECRETS) {
    console.warn("[kaas] No KAAS_WEBHOOK_SECRET(S) set: every signed endpoint will reject requests.");
  }
  const route = createRouter({
    deps: await createDepsFromEnv(),
    adapter: new GenericWebhookAdapter(secretFor),
    baseUrl: (process.env.KAAS_PUBLIC_URL ?? `http://localhost:${port}`).replace(/\/$/, ""),
    widgetSource: readFileSync(path.join(process.cwd(), "public", "embed", "kaas-widget.js"), "utf8"),
    frameAncestors: process.env.KAAS_FRAME_ANCESTORS
  });

  createServer(async (req, res) => {
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const chunk of req) {
      size += (chunk as Buffer).length;
      if (size > MAX_BODY) {
        res.writeHead(413, { "content-type": "application/json" }).end('{"error":{"code":"INVALID_PAYLOAD","message":"Body too large."}}');
        return;
      }
      chunks.push(chunk as Buffer);
    }
    const url = new URL(req.url ?? "/", "http://localhost");
    const headers: Record<string, string | undefined> = {};
    for (const [k, v] of Object.entries(req.headers)) headers[k.toLowerCase()] = Array.isArray(v) ? v[0] : v;
    const out = await route({ method: req.method ?? "GET", path: url.pathname, query: url.searchParams, headers, rawBody: Buffer.concat(chunks).toString("utf8") });
    res.writeHead(out.status, out.headers).end(out.body);
  }).listen(port, () => console.log(`[kaas] listening on :${port}`));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
