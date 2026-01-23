import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { authConfig } from '@/lib/auth';

const createReportSchema = z.object({
  companyId: z.string().min(1, 'Entreprise requise'),
  reportingYear: z.number().int().min(2020).max(2100),
});

// GET - List user's reports
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('companyId');

    const where = companyId
      ? {
          companyId,
          company: { userId: session.user.id },
        }
      : {
          company: { userId: session.user.id },
        };

    const reports = await prisma.report.findMany({
      where,
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
        disclosures: {
          select: {
            id: true,
            vsmeCode: true,
            status: true,
          },
        },
      },
      orderBy: [{ reportingYear: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({ reports });
  } catch (error) {
    console.error('Error fetching reports:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des rapports' },
      { status: 500 }
    );
  }
}

// POST - Create a new report
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const body = await request.json();
    const { companyId, reportingYear } = createReportSchema.parse(body);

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

    // Check if report already exists for this year
    const existingReport = await prisma.report.findUnique({
      where: {
        companyId_reportingYear: {
          companyId,
          reportingYear,
        },
      },
    });

    if (existingReport) {
      return NextResponse.json(
        { error: `Un rapport existe déjà pour l'année ${reportingYear}` },
        { status: 400 }
      );
    }

    // Create report with all disclosures
    const vsmeDisclosures = [
      'B1_BASIS_FOR_PREPARATION',
      'B2_PRACTICES_FOR_TRANSITION',
      'B3_ENERGY_GHG',
      'B4_POLLUTION',
      'B5_BIODIVERSITY',
      'B6_WATER',
      'B7_RESOURCE_USE',
      'B8_WORKFORCE',
      'B9_HEALTH_SAFETY',
      'B10_REMUNERATION',
      'B11_GOVERNANCE',
    ] as const;

    const report = await prisma.report.create({
      data: {
        companyId,
        reportingYear,
        periodStart: new Date(`${reportingYear}-01-01`),
        periodEnd: new Date(`${reportingYear}-12-31`),
        status: 'DRAFT',
        disclosures: {
          create: vsmeDisclosures.map((code) => ({
            vsmeCode: code,
            status: 'NOT_STARTED',
          })),
        },
      },
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
        disclosures: true,
      },
    });

    return NextResponse.json({ report }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0]?.message ?? 'Validation error' },
        { status: 400 }
      );
    }
    console.error('Error creating report:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la création du rapport' },
      { status: 500 }
    );
  }
}
