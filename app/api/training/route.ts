import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

const VALID_SESSION_TYPES = ['Tactical', 'Fitness', 'Recovery', 'Match Preparation', 'Set Pieces'];

interface TrainingCreateBody {
  sessionDate: string;
  sessionType: string;
  duration: number;
  location?: string;
  coach?: string;
  description?: string;
}

function validateTrainingBody(body: Partial<TrainingCreateBody>, isCreate: boolean): string | null {
  if (isCreate) {
    if (!body.sessionDate) {
      return 'Session date is required';
    }
    const sessionDate = new Date(body.sessionDate);
    if (isNaN(sessionDate.getTime())) {
      return 'Session date must be a valid date';
    }
    if (!body.sessionType || typeof body.sessionType !== 'string' || body.sessionType.trim().length === 0) {
      return 'Session type is required';
    }
    if (body.duration === undefined || typeof body.duration !== 'number') {
      return 'Duration is required';
    }
  }

  if (body.sessionType !== undefined && !VALID_SESSION_TYPES.includes(body.sessionType)) {
    return `Session type must be one of: ${VALID_SESSION_TYPES.join(', ')}`;
  }

  if (body.duration !== undefined) {
    if (typeof body.duration !== 'number' || !Number.isInteger(body.duration) || body.duration <= 0) {
      return 'Duration must be a positive integer (in minutes)';
    }
  }

  return null;
}

// GET /api/training - List all training sessions sorted by sessionDate desc
export async function GET() {
  try {
    const sessions = await db.trainingSession.findMany({
      orderBy: { sessionDate: 'desc' },
      include: {
        trainingAttendance: {
          include: {
            player: {
              select: { id: true, firstName: true, lastName: true, jerseyNumber: true, position: true },
            },
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: sessions,
    });
  } catch (error) {
    console.error('Error fetching training sessions:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch training sessions' },
      { status: 500 }
    );
  }
}

// POST /api/training - Create a new training session
export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as TrainingCreateBody;

    const validationError = validateTrainingBody(body, true);
    if (validationError) {
      return NextResponse.json(
        { success: false, error: validationError },
        { status: 400 }
      );
    }

    const session = await db.trainingSession.create({
      data: {
        sessionDate: new Date(body.sessionDate),
        sessionType: body.sessionType.trim(),
        duration: body.duration,
        location: body.location || 'Etihad Training Complex',
        coach: body.coach,
        description: body.description,
      },
    });

    return NextResponse.json(
      { success: true, data: session },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Error creating training session:', error);
    const message = error instanceof Error ? error.message : 'Failed to create training session';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
