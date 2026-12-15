import Stripe from 'stripe';
import env from './env.js';

/**
 * Payment gateway init. Exports `null` when STRIPE_KEY is not set
 * so the API still boots in development without payment credentials.
 */
const stripe = env.STRIPE_KEY ? new Stripe(env.STRIPE_KEY) : null;

export const stripeReady = Boolean(stripe);
export default stripe;
