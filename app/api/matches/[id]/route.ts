import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

const VALID_COMPETITIONS = ['Premier League', 'Champions League', 'FA Cup', 'Carabao Cup', 'Community Shield', 'Friendly', 'Other'];
const VALID_RESULTS = ['Win', 'Draw', 'Loss'];

interface MatchUpdateBody {
  opponent?: string;
  competition?: string;
  matchDate?: string;
  venue?: string;
  isHome?: boolean;
  scoreFor?: number | null;
  scoreAgainst?: number | null;
  result?: string | null;
  mvpPlayer?: string | null;
  notes?: string | null;
}

function validateMatchBody(body: Partial<MatchUpdateBody>): string | null {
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

// GET /api/matches/[id] - Get a single match by ID
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const match = await db.match.findUnique({
      where: { id },
      include: {
        matchEvents: {
          include: {
            player: {
              select: { id: true, firstName: true, lastName: true, jerseyNumber: true },
            },
          },
          orderBy: { minute: 'asc' },
        },
      },
    });

    if (!match) {
      return NextResponse.json(
        { success: false, error: 'Match not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: match,
    });
  } catch (error) {
    console.error('Error fetching match:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch match' },
      { status: 500 }
    );
  }
}

// PUT /api/matches/[id] - Update a match
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await db.match.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Match not found' },
        { status: 404 }
      );
    }

    const body = await request.json() as MatchUpdateBody;

    const validationError = validateMatchBody(body);
    if (validationError) {
      return NextResponse.json(
        { success: false, error: validationError },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (body.opponent !== undefined) updateData.opponent = body.opponent.trim();
    if (body.competition !== undefined) updateData.competition = body.competition.trim();
    if (body.matchDate !== undefined) updateData.matchDate = new Date(body.matchDate);
    if (body.venue !== undefined) updateData.venue = body.venue;
    if (body.isHome !== undefined) updateData.isHome = body.isHome;
    if (body.scoreFor !== undefined) updateData.scoreFor = body.scoreFor;
    if (body.scoreAgainst !== undefined) updateData.scoreAgainst = body.scoreAgainst;
    if (body.result !== undefined) updateData.result = body.result;
    if (body.mvpPlayer !== undefined) updateData.mvpPlayer = body.mvpPlayer;
    if (body.notes !== undefined) updateData.notes = body.notes;

    const match = await db.match.update({
      where: { id },
      data: updateData,
      include: {
        matchEvents: {
          include: {
            player: {
              select: { id: true, firstName: true, lastName: true, jerseyNumber: true },
            },
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: match,
    });
  } catch (error: unknown) {
    console.error('Error updating match:', error);
    const message = error instanceof Error ? error.message : 'Failed to update match';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

// DELETE /api/matches/[id] - Delete a match
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await db.match.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Match not found' },
        { status: 404 }
      );
    }

    await db.match.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: 'Match deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting match:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete match' },
      { status: 500 }
    );
  }
}
