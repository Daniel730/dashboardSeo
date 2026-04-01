import Stripe from 'stripe';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY || 'mock_key_for_build';

export const stripe = new Stripe(stripeSecretKey, {
  apiVersion: '2026-03-25.dahlia' as any,
});
