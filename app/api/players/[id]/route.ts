import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

const VALID_POSITIONS = ['Forward', 'Midfielder', 'Defender', 'Goalkeeper'];
const VALID_STATUSES = ['Active', 'Injured', 'Loaned', 'Suspended'];

interface PlayerUpdateBody {
  firstName?: string;
  lastName?: string;
  position?: string;
  nationality?: string;
  age?: number;
  jerseyNumber?: number;
  contractStart?: string;
  contractEnd?: string;
  salary?: number;
  goals?: number;
  assists?: number;
  appearances?: number;
  status?: string;
  image?: string | null;
}

function validatePlayerBody(body: Partial<PlayerUpdateBody>): string | null {
  if (body.age !== undefined) {
    if (typeof body.age !== 'number' || !Number.isInteger(body.age)) {
      return 'Age must be an integer';
    }
    if (body.age < 16 || body.age > 50) {
      return 'Age must be between 16 and 50';
    }
  }

  if (body.jerseyNumber !== undefined) {
    if (typeof body.jerseyNumber !== 'number' || !Number.isInteger(body.jerseyNumber)) {
      return 'Jersey number must be an integer';
    }
    if (body.jerseyNumber < 1 || body.jerseyNumber > 99) {
      return 'Jersey number must be between 1 and 99';
    }
  }

  if (body.position !== undefined) {
    if (!VALID_POSITIONS.includes(body.position)) {
      return `Position must be one of: ${VALID_POSITIONS.join(', ')}`;
    }
  }

  if (body.salary !== undefined && typeof body.salary === 'number' && body.salary < 0) {
    return 'Salary must be a non-negative number';
  }

  if (body.status !== undefined && !VALID_STATUSES.includes(body.status)) {
    return `Status must be one of: ${VALID_STATUSES.join(', ')}`;
  }

  return null;
}

// GET /api/players/[id] - Get a single player by ID
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const player = await db.player.findUnique({
      where: { id },
      include: {
        trainingAttendance: {
          include: {
            trainingSession: true,
          },
        },
        matchEvents: {
          include: {
            match: true,
          },
        },
      },
    });

    if (!player) {
      return NextResponse.json(
        { success: false, error: 'Player not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: player,
    });
  } catch (error) {
    console.error('Error fetching player:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch player' },
      { status: 500 }
    );
  }
}

// PUT /api/players/[id] - Update a player
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await db.player.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Player not found' },
        { status: 404 }
      );
    }

    const body = await request.json() as PlayerUpdateBody;

    const validationError = validatePlayerBody(body);
    if (validationError) {
      return NextResponse.json(
        { success: false, error: validationError },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (body.firstName !== undefined) updateData.firstName = body.firstName.trim();
    if (body.lastName !== undefined) updateData.lastName = body.lastName.trim();
    if (body.position !== undefined) updateData.position = body.position;
    if (body.nationality !== undefined) updateData.nationality = body.nationality;
    if (body.age !== undefined) updateData.age = body.age;
    if (body.jerseyNumber !== undefined) updateData.jerseyNumber = body.jerseyNumber;
    if (body.contractStart !== undefined) updateData.contractStart = new Date(body.contractStart);
    if (body.contractEnd !== undefined) updateData.contractEnd = new Date(body.contractEnd);
    if (body.salary !== undefined) updateData.salary = body.salary;
    if (body.goals !== undefined) updateData.goals = body.goals;
    if (body.assists !== undefined) updateData.assists = body.assists;
    if (body.appearances !== undefined) updateData.appearances = body.appearances;
    if (body.status !== undefined) updateData.status = body.status;
    if (body.image !== undefined) updateData.image = body.image;

    const player = await db.player.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: player,
    });
  } catch (error: unknown) {
    console.error('Error updating player:', error);
    const message = error instanceof Error ? error.message : 'Failed to update player';

    if (message.includes('Unique constraint')) {
      return NextResponse.json(
        { success: false, error: 'A player with this jersey number already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

// DELETE /api/players/[id] - Delete a player
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await db.player.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Player not found' },
        { status: 404 }
      );
    }

    await db.player.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: 'Player deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting player:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete player' },
      { status: 500 }
    );
  }
}
