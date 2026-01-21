import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import db from '@/lib/db';
import { generateId } from '@/lib/utils';

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as any).id;
  const userRole = (session.user as any).role;

  let equipment;
  if (userRole === 'admin') {
    // Admin sees all equipment
    equipment = db.prepare(`
      SELECT e.*, u.name as owner_name, u.email as owner_email
      FROM equipment e
      LEFT JOIN users u ON e.user_id = u.id
      ORDER BY e.created_at DESC
    `).all();
  } else {
    // Regular users see only their equipment
    equipment = db.prepare(`
      SELECT * FROM equipment
      WHERE user_id = ?
      ORDER BY created_at DESC
    `).all(userId);
  }

  return NextResponse.json(equipment);
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const userId = (session.user as any).id;
  const body = await request.json();

  const {
    name,
    category,
    make,
    model,
    serialNumber,
    vin,
    year,
    tireDetails,
    notes,
    currentMileage,
    currentHours,
  } = body;

  if (!name || !category) {
    return NextResponse.json({ error: 'Name and category are required' }, { status: 400 });
  }

  const id = generateId();

  db.prepare(`
    INSERT INTO equipment (
      id, user_id, name, category, make, model, serial_number,
      vin, year, tire_details, notes, current_mileage, current_hours
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, userId, name, category, make || null, model || null, serialNumber || null,
    vin || null, year || null, tireDetails || null, notes || null,
    currentMileage || null, currentHours || null
  );

  const equipment = db.prepare('SELECT * FROM equipment WHERE id = ?').get(id);

  return NextResponse.json(equipment, { status: 201 });
}
