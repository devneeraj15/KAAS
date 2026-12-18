import { kaasConfig } from "../kaas.config";
import { formatMoney } from "../core/format";
import type { ImpactCard, ImpactRecord } from "../core/types";

/** Every value that came from a host payload goes through this before it touches HTML or SVG. */
export function esc(value: unknown): string {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

const t = kaasConfig.theme;

/** Wrap text at ~maxChars per line for the SVG card (SVG has no auto-wrap). */
function wrap(text: string, maxChars: number, maxLines: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    if ((line + " " + word).trim().length > maxChars) {
      lines.push(line);
      line = word;
    } else line = (line + " " + word).trim();
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines).map((l, i, a) => (i === a.length - 1 && lines.length > maxLines ? l.replace(/.{0,1}$/, "…") : l));
}

/** A self-contained 1200x630 share image (works as an Open Graph / social upload). */
export function cardSvg(card: ImpactCard): string {
  const head = wrap(card.headline, 30, 3)
    .map((l, i) => `<tspan x="80" dy="${i === 0 ? 0 : 72}">${esc(l)}</tspan>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="${esc(card.headline)}">
<rect width="1200" height="630" fill="${t.cream}"/>
<rect x="0" y="0" width="16" height="630" fill="${t.accent}"/>
<text x="80" y="96" font-family="system-ui,Segoe UI,Arial,sans-serif" font-size="26" font-weight="700" fill="${t.accentInk}">${esc(kaasConfig.product.name.toUpperCase())}</text>
<text x="80" y="220" font-family="system-ui,Segoe UI,Arial,sans-serif" font-size="60" font-weight="800" fill="${t.ink}">${head}</text>
<text x="80" y="500" font-family="system-ui,Segoe UI,Arial,sans-serif" font-size="88" font-weight="800" fill="${t.accent}">${esc(formatMoney(card.amount))}</text>
<text x="80" y="560" font-family="system-ui,Segoe UI,Arial,sans-serif" font-size="30" fill="#666">to ${esc(card.ngoName)} · ${esc(card.sessionDate)}</text>
</svg>`;
}

/** The iframe page: the card, a copy button and share links. No scripts load from third parties. */
export function cardPage(record: ImpactRecord, side: "expert" | "attendee", imageUrl: string): string {
  const card = record.cards[side];
  const text = encodeURIComponent(card.shareText);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(card.headline)}</title>
<meta property="og:title" content="${esc(card.headline)}"><meta property="og:image" content="${esc(imageUrl)}">
<style>
*{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui,Segoe UI,Arial,sans-serif;color:${t.ink};background:${t.canvas}}
.card{margin:12px;border:1px solid #ebebeb;border-radius:20px;overflow:hidden;background:${t.cream}}
.card img{display:block;width:100%;height:auto}
.body{padding:16px 20px 20px}.share{margin:0 0 12px;color:#444}
.row{display:flex;flex-wrap:wrap;gap:8px}
a.b,button.b{appearance:none;border:1px solid #dcdcdc;background:#fff;color:${t.ink};padding:9px 14px;border-radius:999px;font:600 14px system-ui;cursor:pointer;text-decoration:none}
.p{background:${t.accent};border-color:${t.accent};color:#fff}
</style></head><body>
<div class="card"><img src="${esc(imageUrl)}" alt="${esc(card.headline)}">
<div class="body"><p class="share" id="t">${esc(card.shareText)}</p>
<div class="row">
<button class="b p" id="copy" type="button">Copy text</button>
<a class="b" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${text}">Share on X</a>
<a class="b" target="_blank" rel="noopener" href="https://www.linkedin.com/feed/?shareActive=true&text=${text}">Share on LinkedIn</a>
<a class="b" href="${esc(imageUrl)}" download="impact-card.svg">Download image</a>
</div></div></div>
<script>
var c=document.getElementById("copy");c.onclick=function(){var s=document.getElementById("t").textContent;
(navigator.clipboard?navigator.clipboard.writeText(s):Promise.reject()).then(function(){c.textContent="Copied"},function(){c.textContent="Select and copy"})};
function h(){parent.postMessage({kaas:"resize",height:document.documentElement.scrollHeight},"*")}addEventListener("load",h);addEventListener("resize",h);
</script></body></html>`;
}
