import { kaasConfig } from "../kaas.config";

/**
 * Read-only helpers over kaas.config.ts. UI code imports `BRAND` (name kept
 * for the call sites) and never reads the raw config strings directly.
 */

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const { product, platform, vocabulary: vocab } = kaasConfig;

/** Fill {tokens} in a config copy string. */
export function fill(template: string): string {
  const tokens: Record<string, string> = {
    product: product.shortName,
    productLong: product.name,
    platform: platform.name,
    expert: vocab.expert,
    experts: vocab.experts,
    attendee: vocab.attendee,
    attendees: vocab.attendees,
    Expert: cap(vocab.expert),
    Experts: cap(vocab.experts),
    Attendee: cap(vocab.attendee),
    Attendees: cap(vocab.attendees)
  };
  return template.replace(/\{(\w+)\}/g, (m, key: string) => tokens[key] ?? m);
}

export const BRAND = {
  /** Short product name, e.g. "KAAS". */
  module: product.shortName,
  /** Full product name, "Karma as a Service". */
  moduleLong: product.name,
  tagline: product.tagline,
  /** Partner platform name, or "" when running neutral. */
  platformName: platform.name,
  hasPlatform: platform.name.trim().length > 0,
  logoText: platform.logoText || product.shortName,
  logoUrl: platform.logoUrl,
  profileUrlBase: platform.profileUrlBase,
  hostNav: platform.hostNav,
  /** "KAAS on DemoMentors" when a platform is set, otherwise just "KAAS". */
  onPlatform: (prefix: string = product.shortName) => (platform.name ? `${prefix} on ${platform.name}` : prefix)
} as const;

export const VOCAB = {
  expert: vocab.expert,
  experts: vocab.experts,
  attendee: vocab.attendee,
  attendees: vocab.attendees,
  Expert: cap(vocab.expert),
  Experts: cap(vocab.experts),
  Attendee: cap(vocab.attendee),
  Attendees: cap(vocab.attendees)
} as const;

export const COPY = {
  // With no platform configured, "New on {platform}" falls back to the product name.
  heroBadge: BRAND.hasPlatform ? fill(kaasConfig.copy.heroBadge) : `New: ${product.shortName}`,
  heroBody: fill(kaasConfig.copy.heroBody),
  whyEyebrow: fill(kaasConfig.copy.whyEyebrow),
  whyTitle: fill(kaasConfig.copy.whyTitle),
  footer: fill(kaasConfig.copy.footer)
} as const;

export const THEME = kaasConfig.theme;

/** CSS that overrides the Tailwind theme variables with the partner's colours. */
export function themeCss(): string {
  const t = kaasConfig.theme;
  return `:root{--color-coral:${t.accent};--color-coral-hover:${t.accentHover};--color-coral-ink:${t.accentInk};--color-coral-soft:${t.accentSoft};--color-ink:${t.ink};--color-canvas:${t.canvas};--color-cream:${t.cream};}`;
}
