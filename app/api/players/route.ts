import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

const VALID_POSITIONS = ['Forward', 'Midfielder', 'Defender', 'Goalkeeper'];

// GET /api/players - Fetch list of players with pagination
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    const [players, total] = await Promise.all([
      db.player.findMany({
        skip,
        take: limit,
        orderBy: { lastName: 'asc' },
      }),
      db.player.count(),
    ]);

    return NextResponse.json({
      success: true,
      data: players,
      pagination: {
        total,
        totalPages: Math.ceil(total / limit),
        currentPage: page,
      },
    });
  } catch (error) {
    console.error('Error fetching players:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch players' },
      { status: 500 }
    );
  }
}

// POST /api/players - Create a new player
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Basic Validation
    if (!body.firstName || !body.lastName || !body.jerseyNumber) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const player = await db.player.create({
      data: {
        firstName: body.firstName.trim(),
        lastName: body.lastName.trim(),
        position: body.position || 'Forward',
        nationality: body.nationality || 'Unknown',
        age: parseInt(body.age) || 20,
        jerseyNumber: parseInt(body.jerseyNumber),
        salary: parseFloat(body.salary) || 0,
        status: body.status || 'Active',
        contractStart: body.contractStart ? new Date(body.contractStart) : new Date(),
        contractEnd: body.contractEnd ? new Date(body.contractEnd) : null,
      },
    });

    return NextResponse.json({ success: true, data: player }, { status: 201 });
  } catch (error: any) {
    console.error('Error creating player:', error);
    
    // Handle duplicate jersey number
    if (error.code === 'P2002') {
      return NextResponse.json(
        { success: false, error: 'Jersey number already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Failed to create player' },
      { status: 500 }
    );
  }
}