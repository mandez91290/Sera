import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { authConfig } from '@/lib/auth';

const updateCompanySchema = z.object({
  name: z.string().min(1, 'Nom requis').optional(),
  siret: z.string().length(14, 'SIRET invalide').optional().nullable(),
  siren: z.string().length(9, 'SIREN invalide').optional().nullable(),
  legalForm: z.enum(['SAS', 'SARL', 'SA', 'EURL', 'SNC', 'AUTO_ENTREPRENEUR', 'ASSOCIATION', 'OTHER']).optional().nullable(),
  naf: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  postalCode: z.string().optional().nullable(),
  country: z.string().optional(),
  website: z.string().url().optional().nullable().or(z.literal('')),
  employeeCount: z.number().int().positive().optional().nullable(),
  revenueEuros: z.number().positive().optional().nullable(),
  fiscalYearEnd: z.number().int().min(1).max(12).optional(),
});

type RouteParams = {
  params: Promise<{ id: string }>;
};

// GET - Get a single company
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { id } = await params;

    const company = await prisma.company.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
      include: {
        sites: true,
        reports: {
          orderBy: { reportingYear: 'desc' },
          take: 5,
        },
        employees: {
          orderBy: { year: 'desc' },
          take: 1,
        },
      },
    });

    if (!company) {
      return NextResponse.json(
        { error: 'Entreprise non trouvée' },
        { status: 404 }
      );
    }

    return NextResponse.json({ company });
  } catch (error) {
    console.error('Error fetching company:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de l\'entreprise' },
      { status: 500 }
    );
  }
}

// PUT - Update a company
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const data = updateCompanySchema.parse(body);

    // Verify ownership
    const existing = await prisma.company.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Entreprise non trouvée' },
        { status: 404 }
      );
    }

    // Check if SIRET already used by another company
    if (data.siret && data.siret !== existing.siret) {
      const siretExists = await prisma.company.findUnique({
        where: { siret: data.siret },
      });
      if (siretExists) {
        return NextResponse.json(
          { error: 'Une autre entreprise utilise déjà ce SIRET' },
          { status: 400 }
        );
      }
    }

    const company = await prisma.company.update({
      where: { id },
      data: {
        ...data,
        website: data.website || null,
      },
      include: {
        sites: true,
      },
    });

    return NextResponse.json({ company });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0]?.message ?? 'Validation error' },
        { status: 400 }
      );
    }
    console.error('Error updating company:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de l\'entreprise' },
      { status: 500 }
    );
  }
}

// DELETE - Delete a company
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { id } = await params;

    // Verify ownership
    const existing = await prisma.company.findFirst({
      where: {
        id,
        userId: session.user.id,
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Entreprise non trouvée' },
        { status: 404 }
      );
    }

    await prisma.company.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting company:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression de l\'entreprise' },
      { status: 500 }
    );
  }
}
