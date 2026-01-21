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
  const year = searchParams.get('year');

  let query = 'SELECT * FROM expenses WHERE 1=1';
  const params: any[] = [];

  if (equipmentId) {
    query += ' AND equipment_id = ?';
    params.push(equipmentId);
  }

  if (year) {
    query += ' AND strftime("%Y", date) = ?';
    params.push(year);
  }

  query += ' ORDER BY date DESC';

  const expenses = db.prepare(query).all(...params);

  return NextResponse.json(expenses);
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
    amount,
    date,
    vendor,
    invoiceUrl,
    notes,
  } = body;

  if (!equipmentId || !type || !description || !amount || !date) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const id = generateId();

  db.prepare(`
    INSERT INTO expenses (
      id, equipment_id, type, description, amount, date, vendor, invoice_url, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, equipmentId, type, description, amount, date,
    vendor || null, invoiceUrl || null, notes || null
  );

  const expense = db.prepare('SELECT * FROM expenses WHERE id = ?').get(id);

  return NextResponse.json(expense, { status: 201 });
}
