import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { renderToBuffer } from '@react-pdf/renderer';
import { prisma } from '@/lib/db';
import { authConfig } from '@/lib/auth';
import { VSMEReportPDF } from '@/lib/pdf/report-template';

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
            id: true,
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

    // Check if user has a paid subscription
    const isPaid = report.company.subscriptionTier !== 'FREE';

    // Prepare report data for PDF
    const reportData = {
      id: report.id,
      reportingYear: report.reportingYear,
      company: {
        name: report.company.name,
        siret: report.company.siret,
        address: report.company.address,
        city: report.company.city,
        postalCode: report.company.postalCode,
        employeeCount: report.company.employeeCount,
        revenueEuros: report.company.revenueEuros
          ? Number(report.company.revenueEuros)
          : null,
      },
      disclosures: report.disclosures.map((d) => ({
        vsmeCode: d.vsmeCode,
        status: d.status,
        data: d.data as Record<string, unknown> | null,
        notes: d.notes,
      })),
      generatedAt: new Date(),
      isPaid,
    };

    // Generate PDF
    const pdfBuffer = await renderToBuffer(
      VSMEReportPDF({ data: reportData })
    );

    // Update report with PDF generation timestamp
    await prisma.report.update({
      where: { id },
      data: {
        pdfGeneratedAt: new Date(),
      },
    });

    // Return PDF as download
    const fileName = `VSME-${report.company.name.replace(/[^a-zA-Z0-9]/g, '-')}-${report.reportingYear}.pdf`;

    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    console.error('Error generating PDF:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la génération du PDF' },
      { status: 500 }
    );
  }
}
