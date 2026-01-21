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
    SELECT * FROM fuel_records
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
    date,
    gallons,
    costPerGallon,
    totalCost,
    mileage,
    hours,
    location,
    notes,
  } = body;

  if (!equipmentId || !date || !gallons || !costPerGallon || !totalCost) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const id = generateId();

  db.prepare(`
    INSERT INTO fuel_records (
      id, equipment_id, date, gallons, cost_per_gallon, total_cost,
      mileage, hours, location, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, equipmentId, date, gallons, costPerGallon, totalCost,
    mileage || null, hours || null, location || null, notes || null
  );

  const record = db.prepare('SELECT * FROM fuel_records WHERE id = ?').get(id);

  return NextResponse.json(record, { status: 201 });
}
