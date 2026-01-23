import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/db';
import { authConfig } from '@/lib/auth';
import { calculateEmissions, type ElectricitySource } from '@/lib/emissions';

type RouteParams = {
  params: Promise<{ id: string }>;
};

// GET - Calculate emissions for a report
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { id } = await params;

    // Get the report with B3 disclosure data
    const report = await prisma.report.findFirst({
      where: {
        id,
        company: {
          userId: session.user.id,
        },
      },
      include: {
        disclosures: {
          where: {
            vsmeCode: 'B3_ENERGY_GHG',
          },
        },
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!report) {
      return NextResponse.json(
        { error: 'Rapport non trouvé' },
        { status: 404 }
      );
    }

    const b3Disclosure = report.disclosures[0];
    if (!b3Disclosure || !b3Disclosure.data) {
      return NextResponse.json({
        report: {
          id: report.id,
          reportingYear: report.reportingYear,
          company: report.company,
        },
        emissions: null,
        message: 'Aucune donnée énergétique saisie. Complétez la section B3.',
      });
    }

    const data = b3Disclosure.data as Record<string, unknown>;

    // Calculate emissions
    const emissions = calculateEmissions({
      electricityKwh: data.electricityKwh as number | undefined,
      electricitySource: data.electricitySource as ElectricitySource | undefined,
      naturalGasKwh: data.naturalGasKwh as number | undefined,
      fuelOilLiters: data.fuelOilLiters as number | undefined,
      vehicleFuelLiters: data.vehicleFuelLiters as number | undefined,
      propaneLiters: data.propaneLiters as number | undefined,
    });

    // Update report with calculated totals
    await prisma.report.update({
      where: { id },
      data: {
        totalScope1: emissions.scope1.total,
        totalScope2: emissions.scope2.total,
      },
    });

    return NextResponse.json({
      report: {
        id: report.id,
        reportingYear: report.reportingYear,
        company: report.company,
      },
      emissions,
    });
  } catch (error) {
    console.error('Error calculating emissions:', error);
    return NextResponse.json(
      { error: 'Erreur lors du calcul des émissions' },
      { status: 500 }
    );
  }
}
