const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'my-garage.db');
const db = new Database(dbPath);

function generateId() {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

async function seedDatabase() {
  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS equipment (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      make TEXT,
      model TEXT,
      serial_number TEXT,
      vin TEXT,
      year INTEGER,
      tire_details TEXT,
      notes TEXT,
      current_mileage REAL,
      current_hours REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS maintenance_records (
      id TEXT PRIMARY KEY,
      equipment_id TEXT NOT NULL,
      type TEXT NOT NULL,
      description TEXT NOT NULL,
      date DATETIME NOT NULL,
      mileage REAL,
      hours REAL,
      cost REAL,
      vendor TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (equipment_id) REFERENCES equipment(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS fuel_records (
      id TEXT PRIMARY KEY,
      equipment_id TEXT NOT NULL,
      date DATETIME NOT NULL,
      gallons REAL NOT NULL,
      cost_per_gallon REAL NOT NULL,
      total_cost REAL NOT NULL,
      mileage REAL,
      hours REAL,
      location TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (equipment_id) REFERENCES equipment(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id TEXT PRIMARY KEY,
      equipment_id TEXT NOT NULL,
      type TEXT NOT NULL,
      description TEXT NOT NULL,
      amount REAL NOT NULL,
      date DATETIME NOT NULL,
      vendor TEXT,
      invoice_url TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (equipment_id) REFERENCES equipment(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id TEXT PRIMARY KEY,
      equipment_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      due_date DATETIME,
      due_mileage REAL,
      due_hours REAL,
      completed INTEGER DEFAULT 0,
      completed_date DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (equipment_id) REFERENCES equipment(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY,
      equipment_id TEXT NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      url TEXT NOT NULL,
      upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (equipment_id) REFERENCES equipment(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_equipment_user_id ON equipment(user_id);
    CREATE INDEX IF NOT EXISTS idx_maintenance_records_equipment_id ON maintenance_records(equipment_id);
    CREATE INDEX IF NOT EXISTS idx_maintenance_records_date ON maintenance_records(date);
    CREATE INDEX IF NOT EXISTS idx_fuel_records_equipment_id ON fuel_records(equipment_id);
    CREATE INDEX IF NOT EXISTS idx_fuel_records_date ON fuel_records(date);
    CREATE INDEX IF NOT EXISTS idx_expenses_equipment_id ON expenses(equipment_id);
    CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
    CREATE INDEX IF NOT EXISTS idx_expenses_type ON expenses(type);
    CREATE INDEX IF NOT EXISTS idx_reminders_equipment_id ON reminders(equipment_id);
    CREATE INDEX IF NOT EXISTS idx_reminders_completed ON reminders(completed);
    CREATE INDEX IF NOT EXISTS idx_documents_equipment_id ON documents(equipment_id);
  `);

  console.log('Tables created successfully');

  // Check if admin already exists
  const existingAdmin = db.prepare("SELECT * FROM users WHERE email = ?").get('admin@mygarage.com');

  if (!existingAdmin) {
    const adminPassword = bcrypt.hashSync('admin123', 10);
    const adminId = generateId();

    db.prepare(`
      INSERT INTO users (id, email, name, password, role)
      VALUES (?, ?, ?, ?, ?)
    `).run(adminId, 'admin@mygarage.com', 'Admin User', adminPassword, 'admin');

    console.log('✓ Admin user created: admin@mygarage.com / admin123');
  } else {
    console.log('✓ Admin user already exists');
  }

  // Check if demo user exists
  const existingUser = db.prepare("SELECT * FROM users WHERE email = ?").get('demo@mygarage.com');

  if (!existingUser) {
    const userPassword = bcrypt.hashSync('demo123', 10);
    const userId = generateId();

    db.prepare(`
      INSERT INTO users (id, email, name, password, role)
      VALUES (?, ?, ?, ?, ?)
    `).run(userId, 'demo@mygarage.com', 'Demo User', userPassword, 'user');

    console.log('✓ Demo user created: demo@mygarage.com / demo123');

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

    console.log('✓ Demo equipment created');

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

    console.log('✓ Demo maintenance and expense records created');
  } else {
    console.log('✓ Demo user already exists');
  }

  db.close();
  console.log('\n✅ Database initialization complete!');
}

seedDatabase().catch(console.error);
