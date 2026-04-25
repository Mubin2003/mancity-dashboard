import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

const VALID_DEPARTMENTS = ['Technical', 'Medical', 'Analytics', 'Operations'];
const VALID_STATUSES = ['Active', 'Inactive', 'On Leave'];

interface StaffUpdateBody {
  firstName?: string;
  lastName?: string;
  role?: string;
  department?: string;
  nationality?: string;
  email?: string;
  phone?: string | null;
  hireDate?: string;
  salary?: number;
  status?: string;
}

function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validateStaffBody(body: Partial<StaffUpdateBody>): string | null {
  if (body.email !== undefined) {
    if (typeof body.email !== 'string' || !validateEmail(body.email)) {
      return 'A valid email address is required';
    }
  }

  if (body.department !== undefined && !VALID_DEPARTMENTS.includes(body.department)) {
    return `Department must be one of: ${VALID_DEPARTMENTS.join(', ')}`;
  }

  if (body.status !== undefined && !VALID_STATUSES.includes(body.status)) {
    return `Status must be one of: ${VALID_STATUSES.join(', ')}`;
  }

  if (body.salary !== undefined && typeof body.salary === 'number' && body.salary < 0) {
    return 'Salary must be a non-negative number';
  }

  return null;
}

// GET /api/staff/[id] - Get a single staff member by ID
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const staff = await db.staff.findUnique({
      where: { id },
    });

    if (!staff) {
      return NextResponse.json(
        { success: false, error: 'Staff member not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: staff,
    });
  } catch (error) {
    console.error('Error fetching staff:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch staff member' },
      { status: 500 }
    );
  }
}

// PUT /api/staff/[id] - Update a staff member
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await db.staff.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Staff member not found' },
        { status: 404 }
      );
    }

    const body = await request.json() as StaffUpdateBody;

    const validationError = validateStaffBody(body);
    if (validationError) {
      return NextResponse.json(
        { success: false, error: validationError },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (body.firstName !== undefined) updateData.firstName = body.firstName.trim();
    if (body.lastName !== undefined) updateData.lastName = body.lastName.trim();
    if (body.role !== undefined) updateData.role = body.role.trim();
    if (body.department !== undefined) updateData.department = body.department.trim();
    if (body.nationality !== undefined) updateData.nationality = body.nationality.trim();
    if (body.email !== undefined) updateData.email = body.email.trim().toLowerCase();
    if (body.phone !== undefined) updateData.phone = body.phone;
    if (body.hireDate !== undefined) updateData.hireDate = new Date(body.hireDate);
    if (body.salary !== undefined) updateData.salary = body.salary;
    if (body.status !== undefined) updateData.status = body.status;

    const staff = await db.staff.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      data: staff,
    });
  } catch (error: unknown) {
    console.error('Error updating staff:', error);
    const message = error instanceof Error ? error.message : 'Failed to update staff member';

    if (message.includes('Unique constraint')) {
      return NextResponse.json(
        { success: false, error: 'A staff member with this email already exists' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

// DELETE /api/staff/[id] - Delete a staff member
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const existing = await db.staff.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Staff member not found' },
        { status: 404 }
      );
    }

    await db.staff.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: 'Staff member deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting staff:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete staff member' },
      { status: 500 }
    );
  }
}
