import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import { prisma } from '@/lib/db';
import { authConfig } from '@/lib/auth';

const updateSiteSchema = z.object({
  name: z.string().min(1, 'Nom requis').optional(),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  postalCode: z.string().optional().nullable(),
  country: z.string().optional(),
  surfaceM2: z.number().positive().optional().nullable(),
  siteType: z.enum(['OFFICE', 'FACTORY', 'WAREHOUSE', 'STORE', 'MIXED', 'OTHER']).optional().nullable(),
});

type RouteParams = {
  params: Promise<{ siteId: string }>;
};

// GET - Get a single site
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { siteId } = await params;

    const site = await prisma.site.findFirst({
      where: {
        id: siteId,
        company: {
          userId: session.user.id,
        },
      },
      include: {
        energyData: {
          orderBy: { year: 'desc' },
        },
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!site) {
      return NextResponse.json({ error: 'Site non trouvé' }, { status: 404 });
    }

    return NextResponse.json({ site });
  } catch (error) {
    console.error('Error fetching site:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération du site' },
      { status: 500 }
    );
  }
}

// PUT - Update a site
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { siteId } = await params;
    const body = await request.json();
    const data = updateSiteSchema.parse(body);

    // Verify ownership through company
    const existing = await prisma.site.findFirst({
      where: {
        id: siteId,
        company: {
          userId: session.user.id,
        },
      },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Site non trouvé' }, { status: 404 });
    }

    const site = await prisma.site.update({
      where: { id: siteId },
      data,
    });

    return NextResponse.json({ site });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0]?.message ?? 'Validation error' },
        { status: 400 }
      );
    }
    console.error('Error updating site:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la mise à jour du site' },
      { status: 500 }
    );
  }
}

// DELETE - Delete a site
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authConfig);

    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const { siteId } = await params;

    // Verify ownership through company
    const existing = await prisma.site.findFirst({
      where: {
        id: siteId,
        company: {
          userId: session.user.id,
        },
      },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Site non trouvé' }, { status: 404 });
    }

    await prisma.site.delete({
      where: { id: siteId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting site:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la suppression du site' },
      { status: 500 }
    );
  }
}
