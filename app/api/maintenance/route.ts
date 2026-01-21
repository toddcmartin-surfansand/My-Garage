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

  const searchParams = request.nextUrl.searchParams;
  const equipmentId = searchParams.get('equipmentId');

  if (!equipmentId) {
    return NextResponse.json({ error: 'Equipment ID required' }, { status: 400 });
  }

  const records = db.prepare(`
    SELECT * FROM maintenance_records
    WHERE equipment_id = ?
    ORDER BY date DESC
  `).all(equipmentId);

  return NextResponse.json(records);
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const {
    equipmentId,
    type,
    description,
    date,
    mileage,
    hours,
    cost,
    vendor,
    notes,
  } = body;

  if (!equipmentId || !type || !description || !date) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const id = generateId();

  db.prepare(`
    INSERT INTO maintenance_records (
      id, equipment_id, type, description, date, mileage, hours, cost, vendor, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, equipmentId, type, description, date, mileage || null, hours || null,
    cost || null, vendor || null, notes || null
  );

  const record = db.prepare('SELECT * FROM maintenance_records WHERE id = ?').get(id);

  return NextResponse.json(record, { status: 201 });
}
