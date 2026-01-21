import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'my-garage.db');
const db = new Database(dbPath);

// Initialize database tables
export function initDb() {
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
}

// Initialize database on first import
initDb();

export default db;
