import Database from 'better-sqlite3';

// Use a global variable to store the database instance in development
// to avoid creating multiple connections during hot reloading
const globalWithDb = global as typeof globalThis & {
  db?: Database.Database;
};

const dbPath = process.env.DB_PATH || 'hallenbelegung.db';
const db = globalWithDb.db || new Database(dbPath);
db.pragma('journal_mode = WAL');

if (process.env.NODE_ENV === 'development') {
  globalWithDb.db = db;
}

// Initialize Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hall_id TEXT NOT NULL,
    group_name TEXT NOT NULL,
    check_in TEXT NOT NULL,
    check_out TEXT,
    participant_count INTEGER,
    damage_report TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`);

export default db;
