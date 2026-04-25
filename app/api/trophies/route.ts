import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

interface TrophyCreateBody {
  name: string;
  competition: string;
  season: string;
  dateWon: string;
  description?: string;
  image?: string;
}

function validateTrophyBody(body: Partial<TrophyCreateBody>, isCreate: boolean): string | null {
  if (isCreate) {
    if (!body.name || typeof body.name !== 'string' || body.name.trim().length === 0) {
      return 'Trophy name is required';
    }
    if (!body.competition || typeof body.competition !== 'string' || body.competition.trim().length === 0) {
      return 'Competition is required';
    }
    if (!body.season || typeof body.season !== 'string' || body.season.trim().length === 0) {
      return 'Season is required';
    }
    if (!body.dateWon) {
      return 'Date won is required';
    }
    const dateWon = new Date(body.dateWon);
    if (isNaN(dateWon.getTime())) {
      return 'Date won must be a valid date';
    }
  }

  return null;
}

// GET /api/trophies - List all trophies sorted by dateWon desc
export async function GET() {
  try {
    const trophies = await db.trophy.findMany({
      orderBy: { dateWon: 'desc' },
    });

    return NextResponse.json({
      success: true,
      data: trophies,
    });
  } catch (error) {
    console.error('Error fetching trophies:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch trophies' },
      { status: 500 }
    );
  }
}

// POST /api/trophies - Create a new trophy
export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as TrophyCreateBody;

    const validationError = validateTrophyBody(body, true);
    if (validationError) {
      return NextResponse.json(
        { success: false, error: validationError },
        { status: 400 }
      );
    }

    const trophy = await db.trophy.create({
      data: {
        name: body.name.trim(),
        competition: body.competition.trim(),
        season: body.season.trim(),
        dateWon: new Date(body.dateWon),
        description: body.description,
        image: body.image,
      },
    });

    return NextResponse.json(
      { success: true, data: trophy },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Error creating trophy:', error);
    const message = error instanceof Error ? error.message : 'Failed to create trophy';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
