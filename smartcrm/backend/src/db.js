import fs from 'node:fs'
import path from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'
import '../config.js'

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const configuredPath = process.env.SQLITE_PATH || './data/smartcrm.sqlite'
const databasePath = path.resolve(backendRoot, configuredPath)

fs.mkdirSync(path.dirname(databasePath), { recursive: true })

export const db = new DatabaseSync(databasePath)

db.exec('PRAGMA foreign_keys = ON')
db.exec(`
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    city TEXT,
    source TEXT NOT NULL DEFAULT 'Local',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS communications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    direction TEXT NOT NULL DEFAULT 'internal',
    channel TEXT NOT NULL DEFAULT 'note',
    subject TEXT,
    body TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    follow_up_at TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name);
  CREATE INDEX IF NOT EXISTS idx_customers_email ON customers(email);
  CREATE INDEX IF NOT EXISTS idx_communications_customer ON communications(customer_id);
`)

const communicationColumns = new Set(
  db.prepare('PRAGMA table_info(communications)').all().map((column) => column.name)
)
if (!communicationColumns.has('follow_up_at')) {
  db.exec('ALTER TABLE communications ADD COLUMN follow_up_at TEXT')
}
db.exec(`
  UPDATE communications SET status = 'pending' WHERE lower(status) = 'draft';
  UPDATE communications SET status = lower(status);
  CREATE INDEX IF NOT EXISTS idx_communications_status ON communications(status);
  CREATE INDEX IF NOT EXISTS idx_communications_follow_up ON communications(follow_up_at);
`)

const ping = db.prepare('SELECT 1 AS ok').get()

export function databaseStatus() {
  return {
    connected: ping?.ok === 1,
    path: databasePath
  }
}
