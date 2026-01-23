import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { authConfig } from '@/lib/auth';

const updateDisclosureSchema = z.object({
  status: z.enum(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'SKIPPED']).optional(),
  data: z.record(z.unknown()).optional(),
  notes: z.string().optional().nullable(),
});

type RouteParams = {
  params: Promise<{ id: string; disclosureId: string }>;
};

// GET - Get a single disclosure
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { id: reportId, disclosureId } = await params;

    const disclosure = await prisma.disclosure.findFirst({
      where: {
        id: disclosureId,
        reportId,
        report: {
          company: {
            userId: session.user.id,
          },
        },
      },
      include: {
        report: {
          select: {
            id: true,
            reportingYear: true,
            company: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!disclosure) {
      return NextResponse.json(
        { error: 'Section non trouvée' },
        { status: 404 }
      );
    }

    return NextResponse.json({ disclosure });
  } catch (error) {
    console.error('Error fetching disclosure:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération de la section' },
      { status: 500 }
    );
  }
}

// PUT - Update a disclosure
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { id: reportId, disclosureId } = await params;
    const body = await request.json();
    const updateData = updateDisclosureSchema.parse(body);

    // Verify ownership
    const existing = await prisma.disclosure.findFirst({
      where: {
        id: disclosureId,
        reportId,
        report: {
          company: {
            userId: session.user.id,
          },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: 'Section non trouvée' },
        { status: 404 }
      );
    }

    // Merge existing data with new data if provided
    const mergedData = updateData.data
      ? { ...(existing.data as object || {}), ...updateData.data }
      : undefined;

    const disclosure = await prisma.disclosure.update({
      where: { id: disclosureId },
      data: {
        ...(updateData.status && { status: updateData.status }),
        ...(mergedData !== undefined && { data: mergedData }),
        ...(updateData.notes !== undefined && { notes: updateData.notes }),
      },
    });

    // Update report completion percentage
    const allDisclosures = await prisma.disclosure.findMany({
      where: { reportId },
    });

    const completedCount = allDisclosures.filter(
      (d) => d.status === 'COMPLETED' || d.status === 'SKIPPED'
    ).length;

    const completionPct = Math.round((completedCount / allDisclosures.length) * 100);

    await prisma.report.update({
      where: { id: reportId },
      data: {
        completionPct,
        status: completionPct === 100 ? 'COMPLETED' : 'IN_PROGRESS',
      },
    });

    return NextResponse.json({ disclosure, completionPct });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0]?.message ?? 'Validation error' },
        { status: 400 }
      );
    }
    console.error('Error updating disclosure:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour de la section' },
      { status: 500 }
    );
  }
}
