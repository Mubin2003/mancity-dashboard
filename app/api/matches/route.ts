import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

const VALID_COMPETITIONS = ['Premier League', 'Champions League', 'FA Cup', 'Carabao Cup', 'Community Shield', 'Friendly', 'Other'];
const VALID_RESULTS = ['Win', 'Draw', 'Loss'];

interface MatchCreateBody {
  opponent: string;
  competition: string;
  matchDate: string;
  venue?: string;
  isHome?: boolean;
  scoreFor?: number | null;
  scoreAgainst?: number | null;
  result?: string | null;
  mvpPlayer?: string | null;
  notes?: string;
}

function validateMatchBody(body: Partial<MatchCreateBody>, isCreate: boolean): string | null {
  if (isCreate) {
    if (!body.opponent || typeof body.opponent !== 'string' || body.opponent.trim().length === 0) {
      return 'Opponent is required';
    }
    if (!body.competition || typeof body.competition !== 'string' || body.competition.trim().length === 0) {
      return 'Competition is required';
    }
    if (!body.matchDate) {
      return 'Match date is required';
    }
    const matchDate = new Date(body.matchDate);
    if (isNaN(matchDate.getTime())) {
      return 'Match date must be a valid date';
    }
  }

  if (body.competition !== undefined && !VALID_COMPETITIONS.includes(body.competition)) {
    return `Competition must be one of: ${VALID_COMPETITIONS.join(', ')}`;
  }

  if (body.result !== undefined && body.result !== null && !VALID_RESULTS.includes(body.result)) {
    return `Result must be one of: ${VALID_RESULTS.join(', ')}`;
  }

  if (body.scoreFor !== undefined && body.scoreFor !== null) {
    if (typeof body.scoreFor !== 'number' || !Number.isInteger(body.scoreFor) || body.scoreFor < 0) {
      return 'Score must be a non-negative integer';
    }
  }

  if (body.scoreAgainst !== undefined && body.scoreAgainst !== null) {
    if (typeof body.scoreAgainst !== 'number' || !Number.isInteger(body.scoreAgainst) || body.scoreAgainst < 0) {
      return 'Score must be a non-negative integer';
    }
  }

  return null;
}

// GET /api/matches - List all matches with filtering and pagination
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const competition = searchParams.get('competition') || '';
    const result = searchParams.get('result') || '';
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10) || 20));
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {};

    if (competition && VALID_COMPETITIONS.includes(competition)) {
      where.competition = competition;
    }

    if (result && VALID_RESULTS.includes(result)) {
      where.result = result;
    }

    const [matches, total] = await Promise.all([
      db.match.findMany({
        where,
        skip,
        take: limit,
        orderBy: { matchDate: 'desc' },
        include: {
          matchEvents: {
            include: {
              player: {
                select: { id: true, firstName: true, lastName: true, jerseyNumber: true },
              },
            },
          },
        },
      }),
      db.match.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: matches,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching matches:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch matches' },
      { status: 500 }
    );
  }
}

// POST /api/matches - Create a new match
export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as MatchCreateBody;

    const validationError = validateMatchBody(body, true);
    if (validationError) {
      return NextResponse.json(
        { success: false, error: validationError },
        { status: 400 }
      );
    }

    const match = await db.match.create({
      data: {
        opponent: body.opponent.trim(),
        competition: body.competition.trim(),
        matchDate: new Date(body.matchDate),
        venue: body.venue || 'Etihad Stadium',
        isHome: body.isHome ?? true,
        scoreFor: body.scoreFor ?? null,
        scoreAgainst: body.scoreAgainst ?? null,
        result: body.result ?? null,
        mvpPlayer: body.mvpPlayer ?? null,
        notes: body.notes,
      },
    });

    return NextResponse.json(
      { success: true, data: match },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Error creating match:', error);
    const message = error instanceof Error ? error.message : 'Failed to create match';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
