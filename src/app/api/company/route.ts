import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { authConfig } from '@/lib/auth';

const companySchema = z.object({
  name: z.string().min(1, 'Nom requis'),
  siret: z.string().length(14, 'SIRET invalide').optional().nullable(),
  siren: z.string().length(9, 'SIREN invalide').optional().nullable(),
  legalForm: z.enum(['SAS', 'SARL', 'SA', 'EURL', 'SNC', 'AUTO_ENTREPRENEUR', 'ASSOCIATION', 'OTHER']).optional().nullable(),
  naf: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  postalCode: z.string().optional().nullable(),
  country: z.string().default('FR'),
  website: z.string().url().optional().nullable().or(z.literal('')),
  employeeCount: z.number().int().positive().optional().nullable(),
  revenueEuros: z.number().positive().optional().nullable(),
  fiscalYearEnd: z.number().int().min(1).max(12).default(12),
});

// GET - List user's companies
export async function GET() {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const companies = await prisma.company.findMany({
      where: { userId: session.user.id },
      include: {
        sites: true,
        _count: {
          select: { reports: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ companies });
  } catch (error) {
    console.error('Error fetching companies:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des entreprises' },
      { status: 500 }
    );
  }
}

// POST - Create a new company
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const body = await request.json();
    const data = companySchema.parse(body);

    // Check if SIRET already exists
    if (data.siret) {
      const existing = await prisma.company.findUnique({
        where: { siret: data.siret },
      });
      if (existing) {
        return NextResponse.json(
          { error: 'Une entreprise avec ce SIRET existe déjà' },
          { status: 400 }
        );
      }
    }

    const company = await prisma.company.create({
      data: {
        ...data,
        website: data.website || null,
        userId: session.user.id,
      },
      include: {
        sites: true,
      },
    });

    return NextResponse.json({ company }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0]?.message ?? 'Validation error' },
        { status: 400 }
      );
    }
    console.error('Error creating company:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création de l\'entreprise' },
      { status: 500 }
    );
  }
}
