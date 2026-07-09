import "server-only";
import Stripe from "stripe";
import { requiredEnv } from "@/lib/env";

let stripe: Stripe | null = null;

export function getStripe(): Stripe {
  stripe ??= new Stripe(requiredEnv("STRIPE_SECRET_KEY"), {
    apiVersion: "2026-04-22.dahlia",
    typescript: true
  });

  return stripe;
}
