import Stripe from 'stripe';

// Initialize Stripe with API key
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-11-20.acacia',
  typescript: true,
});

// Pricing configuration
export const PRICING = {
  STARTER: {
    priceId: process.env.STRIPE_STARTER_PRICE_ID || '',
    name: 'Starter',
    price: 49,
    interval: 'month' as const,
    features: [
      'Questionnaire VSME complet',
      'Export PDF sans filigrane',
      'Export Excel des données',
      '1 rapport par an',
      'Guide EcoVadis',
      'Support prioritaire',
    ],
  },
  GROWTH: {
    priceId: process.env.STRIPE_GROWTH_PRICE_ID || '',
    name: 'Growth',
    price: 99,
    interval: 'month' as const,
    features: [
      'Tout du plan Starter',
      'Rapports illimités',
      'Logo personnalisé',
      'Comparaison annuelle',
      'Export XBRL (bientôt)',
      'Support dédié',
      'Formation incluse',
    ],
  },
} as const;

export type PlanType = keyof typeof PRICING;

/**
 * Create a Stripe Checkout session for subscription
 */
export async function createCheckoutSession({
  customerId,
  priceId,
  successUrl,
  cancelUrl,
  companyId,
}: {
  customerId?: string;
  priceId: string;
  successUrl: string;
  cancelUrl: string;
  companyId: string;
}) {
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
    customer: customerId || undefined,
    metadata: {
      companyId,
    },
    subscription_data: {
      metadata: {
        companyId,
      },
    },
    locale: 'fr',
    allow_promotion_codes: true,
  });

  return session;
}

/**
 * Create a Stripe Customer Portal session
 */
export async function createPortalSession({
  customerId,
  returnUrl,
}: {
  customerId: string;
  returnUrl: string;
}) {
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });

  return session;
}

/**
 * Get subscription tier from Stripe price ID
 */
export function getTierFromPriceId(priceId: string): string {
  if (priceId === PRICING.STARTER.priceId) return 'STARTER';
  if (priceId === PRICING.GROWTH.priceId) return 'GROWTH';
  return 'FREE';
}
