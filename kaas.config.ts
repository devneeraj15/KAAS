/**
 * kaas.config.ts: the one file a partner edits to white-label Karma as a Service.
 *
 * Everything user-facing that is specific to a host platform lives here:
 * platform name, logo, colours, vocabulary and marketing copy. Components read
 * from `lib/kaas-config.ts` (helpers) and never hard-code a platform name.
 *
 * Leave `platform.name` empty for a neutral, unbranded product.
 */
export const kaasConfig = {
  product: {
    name: "Karma as a Service",
    shortName: "KAAS",
    tagline: "Turn every session into social impact"
  },

  /**
   * The host platform KAAS is embedded in. All fields are optional.
   * Shipped as "DemoMentors", a fictional sample platform, so the demo is
   * self-explanatory. Replace these values (or blank them for a neutral,
   * unbranded product) to white-label for a real partner.
   */
  platform: {
    /** Shown as "KAAS on <name>". Empty = no partner name. */
    name: "DemoMentors",
    /** Text wordmark in the top-left. Falls back to product.shortName. */
    logoText: "DemoMentors",
    /** Optional logo image URL (takes precedence over logoText). */
    logoUrl: "",
    /** Host profile URL pattern shown to experts, e.g. "example.com" => example.com/<handle>. Empty hides it. */
    profileUrlBase: "demomentors.example",
    /** Labels of the host's own sections, drawn as non-clickable context in the demo sidebar. Empty hides the block. */
    hostNav: ["Home", "Bookings", "Services", "Payments"] as string[]
  },

  /** Brand colours. Hex values; the UI derives hover/soft states from these. */
  theme: {
    accent: "#e8503a",
    accentHover: "#d4432e",
    accentInk: "#c13a25",
    accentSoft: "#fdeeea",
    ink: "#141414",
    canvas: "#ffffff",
    cream: "#faf9f6"
  },

  /** Words the UI uses for the two sides of a call. Singular and plural. */
  vocabulary: {
    expert: "expert",
    experts: "experts",
    attendee: "attendee",
    attendees: "attendees"
  },

  /** Marketing copy that partners most often change. {product} and {platform} are filled in. */
  copy: {
    heroBadge: "New on {platform}",
    heroBody:
      "{product} lets {experts} send their session earnings to a verified cause in one tap. {Attendees} book the same 1:1 calls they already love, and every booking becomes public impact they can share.",
    whyEyebrow: "Why {product}",
    whyTitle: "Built to grow your community",
    footer: "{product} · {productLong}. Shown here on DemoMentors, a fictional sample platform."
  }
};

export type KaasConfig = typeof kaasConfig;
