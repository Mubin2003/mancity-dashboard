import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

const VALID_SESSION_TYPES = ['Tactical', 'Fitness', 'Recovery', 'Match Preparation', 'Set Pieces'];

interface TrainingUpdateBody {
  sessionDate?: string;
  sessionType?: string;
  duration?: number;
  location?: string;
  coach?: string | null;
  description?: string | null;
}

function validateTrainingBody(body: Partial<TrainingUpdateBody>): string | null {
  if (body.sessionType !== undefined && !VALID_SESSION_TYPES.includes(body.sessionType)) {
    return `Session type must be one of: ${VALID_SESSION_TYPES.join(', ')}`;
  }

  if (body.duration !== undefined) {
    if (typeof body.duration !== 'number' || !Number.isInteger(body.duration) || body.duration <= 0) {
      return 'Duration must be a positive integer (in minutes)';
    }
  }

  if (body.sessionDate !== undefined) {
    const sessionDate = new Date(body.sessionDate);
    if (isNaN(sessionDate.getTime())) {
      return 'Session date must be a valid date';
    }
  }

  return null;
}

// GET /api/training/[id] - Get a single training session by ID
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await db.trainingSession.findUnique({
      where: { id },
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

    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Training session not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: session,
    });
  } catch (error) {
    console.error('Error fetching training session:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch training session' },
      { status: 500 }
    );
  }
}

// PUT /api/training/[id] - Update a training session
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await db.trainingSession.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Training session not found' },
        { status: 404 }
      );
    }

    const body = await request.json() as TrainingUpdateBody;

    const validationError = validateTrainingBody(body);
    if (validationError) {
      return NextResponse.json(
        { success: false, error: validationError },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (body.sessionDate !== undefined) updateData.sessionDate = new Date(body.sessionDate);
    if (body.sessionType !== undefined) updateData.sessionType = body.sessionType.trim();
    if (body.duration !== undefined) updateData.duration = body.duration;
    if (body.location !== undefined) updateData.location = body.location;
    if (body.coach !== undefined) updateData.coach = body.coach;
    if (body.description !== undefined) updateData.description = body.description;

    const session = await db.trainingSession.update({
      where: { id },
      data: updateData,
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
      data: session,
    });
  } catch (error: unknown) {
    console.error('Error updating training session:', error);
    const message = error instanceof Error ? error.message : 'Failed to update training session';
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

// DELETE /api/training/[id] - Delete a training session
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await db.trainingSession.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Training session not found' },
        { status: 404 }
      );
    }

    await db.trainingSession.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: 'Training session deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting training session:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete training session' },
      { status: 500 }
    );
  }
}
