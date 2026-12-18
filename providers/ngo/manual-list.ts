import type { NgoSource } from "../../core/ports";
import type { Ngo } from "../../core/types";

/**
 * A hand-curated list of NGOs. "Verified" means *you* checked the registration;
 * KAAS does not verify anything on its own. Replace with a giving-platform
 * adapter later without touching core: it only has to implement NgoSource.
 */
export class ManualNgoSource implements NgoSource {
  readonly id = "manual";
  constructor(private readonly ngos: Ngo[]) {}

  async list() {
    return this.ngos;
  }
  async get(id: string) {
    return this.ngos.find((n) => n.id === id) ?? null;
  }
}
