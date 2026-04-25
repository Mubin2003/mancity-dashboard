import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

const VALID_DEPARTMENTS = ['Technical', 'Medical', 'Analytics', 'Operations'];
const VALID_STATUSES = ['Active', 'Inactive', 'On Leave'];

interface StaffCreateBody {
  firstName: string;
  lastName: string;
  role: string;
  department: string;
  nationality: string;
  email: string;
  phone?: string;
  hireDate?: string;
  salary?: number;
  status?: string;
}

function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validateStaffBody(body: Partial<StaffCreateBody>, isCreate: boolean): string | null {
  if (isCreate) {
    if (!body.firstName || typeof body.firstName !== 'string' || body.firstName.trim().length === 0) {
      return 'First name is required';
    }
    if (!body.lastName || typeof body.lastName !== 'string' || body.lastName.trim().length === 0) {
      return 'Last name is required';
    }
    if (!body.role || typeof body.role !== 'string' || body.role.trim().length === 0) {
      return 'Role is required';
    }
    if (!body.department || typeof body.department !== 'string' || body.department.trim().length === 0) {
      return 'Department is required';
    }
    if (!body.nationality || typeof body.nationality !== 'string' || body.nationality.trim().length === 0) {
      return 'Nationality is required';
    }
  }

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

// GET /api/staff - List all staff with filtering
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const department = searchParams.get('department') || '';
    const role = searchParams.get('role')?.trim() || '';

    const where: Record<string, unknown> = {};

    if (department && VALID_DEPARTMENTS.includes(department)) {
      where.department = department;
    }

    if (role) {
      where.role = { contains: role };
    }

    const staff = await db.staff.findMany({
      where,
      orderBy: { lastName: 'asc' },
    });

    return NextResponse.json({
      success: true,
      data: staff,
    });
  } catch (error) {
    console.error('Error fetching staff:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch staff' },
      { status: 500 }
    );
  }
}

// POST /api/staff - Create a new staff member
export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as StaffCreateBody;

    const validationError = validateStaffBody(body, true);
    if (validationError) {
      return NextResponse.json(
        { success: false, error: validationError },
        { status: 400 }
      );
    }

    const staff = await db.staff.create({
      data: {
        firstName: body.firstName.trim(),
        lastName: body.lastName.trim(),
        role: body.role.trim(),
        department: body.department.trim(),
        nationality: body.nationality.trim(),
        email: body.email.trim().toLowerCase(),
        phone: body.phone,
        hireDate: body.hireDate ? new Date(body.hireDate) : undefined,
        salary: body.salary ?? 0,
        status: body.status || 'Active',
      },
    });

    return NextResponse.json(
      { success: true, data: staff },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Error creating staff:', error);
    const message = error instanceof Error ? error.message : 'Failed to create staff';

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
