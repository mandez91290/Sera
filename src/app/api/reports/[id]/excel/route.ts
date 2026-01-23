import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/db';
import { authConfig } from '@/lib/auth';
import { calculateEmissions, type ElectricitySource } from '@/lib/emissions';

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { id } = await params;

    // Get the full report data
    const report = await prisma.report.findFirst({
      where: {
        id,
        company: {
          userId: session.user.id,
        },
      },
      include: {
        company: {
          select: {
            name: true,
            siret: true,
            address: true,
            city: true,
            postalCode: true,
            employeeCount: true,
            revenueEuros: true,
            subscriptionTier: true,
          },
        },
        disclosures: true,
      },
    });

    if (!report) {
      return NextResponse.json(
        { error: 'Rapport non trouvé' },
        { status: 404 }
      );
    }

    // Check subscription - only paid users can export Excel
    if (report.company.subscriptionTier === 'FREE') {
      return NextResponse.json(
        { error: 'Abonnement requis pour l\'export Excel' },
        { status: 403 }
      );
    }

    // Build CSV data (Excel-compatible)
    const rows: string[][] = [];

    // Header
    rows.push(['Rapport VSME - ' + report.company.name]);
    rows.push(['Année de reporting', String(report.reportingYear)]);
    rows.push(['Généré le', new Date().toLocaleDateString('fr-FR')]);
    rows.push([]);

    // Company info
    rows.push(['INFORMATIONS ENTREPRISE']);
    rows.push(['Nom', report.company.name]);
    rows.push(['SIRET', report.company.siret || '']);
    rows.push(['Adresse', `${report.company.address || ''}, ${report.company.postalCode || ''} ${report.company.city || ''}`]);
    rows.push(['Effectif', String(report.company.employeeCount || '')]);
    rows.push([]);

    // Get B3 data for emissions
    const b3Disclosure = report.disclosures.find(d => d.vsmeCode === 'B3_ENERGY_GHG');
    if (b3Disclosure?.data) {
      const data = b3Disclosure.data as Record<string, unknown>;
      const emissions = calculateEmissions({
        electricityKwh: data.electricityKwh as number | undefined,
        electricitySource: data.electricitySource as ElectricitySource | undefined,
        naturalGasKwh: data.naturalGasKwh as number | undefined,
        fuelOilLiters: data.fuelOilLiters as number | undefined,
        vehicleFuelLiters: data.vehicleFuelLiters as number | undefined,
      });

      rows.push(['DONNÉES ÉNERGÉTIQUES']);
      rows.push(['Source', 'Consommation', 'Unité', 'Émissions (tCO2e)']);

      for (const item of emissions.breakdown) {
        rows.push([
          item.source,
          String(item.consumption),
          item.unit,
          item.emissions.toFixed(3),
        ]);
      }
      rows.push([]);

      rows.push(['BILAN ÉMISSIONS GES']);
      rows.push(['Scope 1 (directes)', emissions.scope1.total.toFixed(2), 'tCO2e']);
      rows.push(['Scope 2 (électricité)', emissions.scope2.total.toFixed(2), 'tCO2e']);
      rows.push(['TOTAL', emissions.total.toFixed(2), 'tCO2e']);
      rows.push([]);
    }

    // B8 Workforce data
    const b8Disclosure = report.disclosures.find(d => d.vsmeCode === 'B8_WORKFORCE');
    if (b8Disclosure?.data) {
      const data = b8Disclosure.data as Record<string, unknown>;
      rows.push(['DONNÉES SOCIALES - EFFECTIFS']);
      rows.push(['Effectif total', String(data.totalEmployees || '')]);
      rows.push(['Hommes', String(data.maleEmployees || '')]);
      rows.push(['Femmes', String(data.femaleEmployees || '')]);
      rows.push(['CDI', String(data.permanentContracts || '')]);
      rows.push(['CDD', String(data.fixedTermContracts || '')]);
      rows.push(['Apprentis', String(data.apprentices || '')]);
      rows.push(['Stagiaires', String(data.interns || '')]);
      rows.push([]);
    }

    // B9 Health & Safety
    const b9Disclosure = report.disclosures.find(d => d.vsmeCode === 'B9_HEALTH_SAFETY');
    if (b9Disclosure?.data) {
      const data = b9Disclosure.data as Record<string, unknown>;
      rows.push(['SANTÉ ET SÉCURITÉ']);
      rows.push(['Accidents du travail', String(data.workAccidents || '0')]);
      rows.push(['Accidents mortels', String(data.fatalAccidents || '0')]);
      rows.push(['Jours d\'arrêt', String(data.lostTimeDays || '0')]);
      rows.push([]);
    }

    // B10 Remuneration
    const b10Disclosure = report.disclosures.find(d => d.vsmeCode === 'B10_REMUNERATION');
    if (b10Disclosure?.data) {
      const data = b10Disclosure.data as Record<string, unknown>;
      rows.push(['RÉMUNÉRATION']);
      rows.push(['Écart de rémunération H/F (%)', String(data.genderPayGapPct || '')]);
      rows.push(['Salaire médian (€)', String(data.medianSalaryEuros || '')]);
      rows.push(['Ratio dirigeant/médian', String(data.ceoPayRatio || '')]);
      rows.push(['Heures de formation', String(data.trainingHours || '')]);
      rows.push([]);
    }

    // Convert to CSV
    const csv = rows
      .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
      .join('\n');

    // Add BOM for Excel UTF-8 compatibility
    const bom = '\uFEFF';
    const csvWithBom = bom + csv;

    const fileName = `VSME-${report.company.name.replace(/[^a-zA-Z0-9]/g, '-')}-${report.reportingYear}.csv`;

    return new NextResponse(csvWithBom, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    console.error('Error generating Excel:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la génération de l\'export' },
      { status: 500 }
    );
  }
}
