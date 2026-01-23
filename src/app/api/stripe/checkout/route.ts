import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { authConfig } from '@/lib/auth';
import { createCheckoutSession, PRICING, type PlanType } from '@/lib/stripe';

const checkoutSchema = z.object({
  companyId: z.string().min(1, 'Company ID required'),
  plan: z.enum(['STARTER', 'GROWTH']),
});

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const body = await request.json();
    const { companyId, plan } = checkoutSchema.parse(body);

    // Verify company ownership
    const company = await prisma.company.findFirst({
      where: {
        id: companyId,
        userId: session.user.id,
      },
    });

    if (!company) {
      return NextResponse.json(
        { error: 'Entreprise non trouvée' },
        { status: 404 }
      );
    }

    // Get the correct price ID
    const pricing = PRICING[plan as PlanType];
    if (!pricing.priceId) {
      return NextResponse.json(
        { error: 'Configuration de prix manquante' },
        { status: 500 }
      );
    }

    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';

    // Create Stripe checkout session
    const checkoutSession = await createCheckoutSession({
      customerId: company.stripeCustomerId || undefined,
      priceId: pricing.priceId,
      successUrl: `${baseUrl}/dashboard?checkout=success`,
      cancelUrl: `${baseUrl}/pricing?checkout=cancelled`,
      companyId,
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0]?.message ?? 'Validation error' },
        { status: 400 }
      );
    }
    console.error('Checkout error:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de la session de paiement' },
      { status: 500 }
    );
  }
}
