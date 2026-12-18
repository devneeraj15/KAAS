import type { Ngo } from "../../core/types";
import { SEED_NGOS } from "../../lib/seed-data";

/** The fictional demo NGOs. Not real organisations: never use these for real payouts. */
export const DEMO_NGOS: Ngo[] = SEED_NGOS.map((n) => ({
  id: n.id,
  name: n.name,
  verified: true,
  payoutAccounts: { stripe_connect: n.stripe_connect_id, simulated: n.stripe_connect_id },
  description: n.description,
  category: n.category,
  city: n.city,
  logo: n.logo,
  registrations: { taxId: n.tax_id }
}));
