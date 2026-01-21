import db, { initDb } from './db';
import bcrypt from 'bcryptjs';
import { generateId } from './utils';

export async function seedDatabase() {
  // Check if admin already exists
  const existingAdmin = db.prepare("SELECT * FROM users WHERE email = ?").get('admin@mygarage.com');

  if (!existingAdmin) {
    const adminPassword = await bcrypt.hash('admin123', 10);
    const adminId = generateId();

    db.prepare(`
      INSERT INTO users (id, email, name, password, role)
      VALUES (?, ?, ?, ?, ?)
    `).run(adminId, 'admin@mygarage.com', 'Admin User', adminPassword, 'admin');

    console.log('Admin user created: admin@mygarage.com / admin123');
  }

  // Check if demo user exists
  const existingUser = db.prepare("SELECT * FROM users WHERE email = ?").get('demo@mygarage.com');

  if (!existingUser) {
    const userPassword = await bcrypt.hash('demo123', 10);
    const userId = generateId();

    db.prepare(`
      INSERT INTO users (id, email, name, password, role)
      VALUES (?, ?, ?, ?, ?)
    `).run(userId, 'demo@mygarage.com', 'Demo User', userPassword, 'user');

    console.log('Demo user created: demo@mygarage.com / demo123');

    // Add some demo equipment
    const equipmentId1 = generateId();
    db.prepare(`
      INSERT INTO equipment (id, user_id, name, category, make, model, serial_number, year, current_hours)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(equipmentId1, userId, 'CAT Excavator 320', 'heavy_machinery', 'Caterpillar', '320', 'CAT320-2024-001', 2024, 245.5);

    const equipmentId2 = generateId();
    db.prepare(`
      INSERT INTO equipment (id, user_id, name, category, make, model, serial_number, year, current_mileage)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(equipmentId2, userId, 'Wacker Plate Compactor', 'compaction', 'Wacker Neuson', 'WP1550', 'WN-PC-2023-045', 2023, 0);

    // Add demo maintenance record
    const maintenanceId = generateId();
    db.prepare(`
      INSERT INTO maintenance_records (id, equipment_id, type, description, date, hours, cost, vendor)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(maintenanceId, equipmentId1, 'oil_change', '50-hour oil change service', new Date().toISOString(), 50, 185.50, 'CAT Service Center');

    // Add demo expense
    const expenseId = generateId();
    db.prepare(`
      INSERT INTO expenses (id, equipment_id, type, description, amount, date, vendor)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(expenseId, equipmentId1, 'maintenance', 'Oil and filter change', 185.50, new Date().toISOString(), 'CAT Service Center');

    console.log('Demo equipment and records created');
  }
}
