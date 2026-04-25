import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

interface TrophyUpdateBody {
  name?: string;
  competition?: string;
  season?: string;
  dateWon?: string;
  description?: string | null;
  image?: string | null;
}

function validateTrophyBody(body: Partial<TrophyUpdateBody>): string | null {
  if (body.dateWon !== undefined) {
    const dateWon = new Date(body.dateWon);
    if (isNaN(dateWon.getTime())) {
      return 'Date won must be a valid date';
    }
  }

  return null;
}

// GET /api/trophies/[id] - Get a single trophy by ID
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const trophy = await db.trophy.findUnique({
      where: { id },
    });

    if (!trophy) {
      return NextResponse.json(
        { success: false, error: 'Trophy not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: trophy,
    });
  } catch (error) {
    console.error('Error fetching trophy:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch trophy' },
      { status: 500 }
    );
  }
}

// PUT /api/trophies/[id] - Update a trophy
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await db.trophy.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Trophy not found' },
        { status: 404 }
      );
    }

    const body = await request.json() as TrophyUpdateBody;

    const validationError = validateTrophyBody(body);
    if (validationError) {
      return NextResponse.json(
        { success: false, error: validationError },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (body.name !== undefined) updateData.name = body.name.trim();
    if (body.competition !== undefined) updateData.competition = body.competition.trim();
    if (body.season !== undefined) updateData.season = body.season.trim();
    if (body.dateWon !== undefined) updateData.dateWon = new Date(body.dateWon);
    if (body.description !== undefined) updateData.description = body.description;
    if (body.image !== undefined) updateData.image = body.image;

    const trophy = await db.trophy.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: trophy,
    });
  } catch (error: unknown) {
    console.error('Error updating trophy:', error);
    const message = error instanceof Error ? error.message : 'Failed to update trophy';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

// DELETE /api/trophies/[id] - Delete a trophy
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await db.trophy.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Trophy not found' },
        { status: 404 }
      );
    }

    await db.trophy.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: 'Trophy deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting trophy:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete trophy' },
      { status: 500 }
    );
  }
}
