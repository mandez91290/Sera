import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { authConfig } from '@/lib/auth';

const siteSchema = z.object({
  name: z.string().min(1, 'Nom requis'),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  postalCode: z.string().optional().nullable(),
  country: z.string().default('FR'),
  surfaceM2: z.number().positive().optional().nullable(),
  siteType: z.enum(['OFFICE', 'FACTORY', 'WAREHOUSE', 'STORE', 'MIXED', 'OTHER']).optional().nullable(),
});

type RouteParams = {
  params: Promise<{ id: string }>;
};

// GET - List all sites for a company
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { id: companyId } = await params;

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

    const sites = await prisma.site.findMany({
      where: { companyId },
      include: {
        energyData: {
          orderBy: { year: 'desc' },
          take: 1,
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ sites });
  } catch (error) {
    console.error('Error fetching sites:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des sites' },
      { status: 500 }
    );
  }
}

// POST - Create a new site
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { id: companyId } = await params;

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

    const body = await request.json();
    const data = siteSchema.parse(body);

    const site = await prisma.site.create({
      data: {
        ...data,
        companyId,
      },
    });

    return NextResponse.json({ site }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0]?.message ?? 'Validation error' },
        { status: 400 }
      );
    }
    console.error('Error creating site:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création du site' },
      { status: 500 }
    );
  }
}
