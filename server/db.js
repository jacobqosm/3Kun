import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const dbPath = path.join(DATA_DIR, '3kun.sqlite');
export const db = new DatabaseSync(dbPath);

db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

db.exec(`
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS creators (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE,
    telegram TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'Rassomlik',
    password_hash TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    admin_note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS works (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    creator_id INTEGER NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL,
    image_path TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    rejection_reason TEXT NOT NULL DEFAULT '',
    likes INTEGER NOT NULL DEFAULT 0,
    is_winner INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const defaultSettings = {
  contest_title: 'Qishki Ijodkorlar Tanlovi — 3 Kun',
  current_day: '1',
  entry_fee: '10000',
  prize_amount: '200000',
  max_pool: '500000',
  card_number: process.env.CARD_NUMBER || '5614 6822 1252 0177',
  card_holder: process.env.CARD_HOLDER || 'Irgashev Qodir',
  telegram_admin: process.env.TELEGRAM_ADMIN || '@qcdxn',
  contest_active: '1',
  winner_id: '',
};

const insertSetting = db.prepare(
  'INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)'
);

for (const [key, value] of Object.entries(defaultSettings)) {
  insertSetting.run(key, String(value));
}

// Replace old placeholder defaults if still present in an existing DB
db.prepare("UPDATE settings SET value = ? WHERE key = 'card_number' AND value = '8600 0000 0000 0000'").run(defaultSettings.card_number);
db.prepare("UPDATE settings SET value = ? WHERE key = 'card_holder' AND value = 'ADMIN IJODKOR'").run(defaultSettings.card_holder);
db.prepare("UPDATE settings SET value = ? WHERE key = 'telegram_admin' AND value = '@admin_3kun'").run(defaultSettings.telegram_admin);

export function getSettings() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const map = {};
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return {
    contest_title: map.contest_title || defaultSettings.contest_title,
    current_day: Number(map.current_day || 1),
    entry_fee: Number(map.entry_fee || 10000),
    prize_amount: Number(map.prize_amount || 200000),
    max_pool: Number(map.max_pool || 500000),
    card_number: map.card_number || defaultSettings.card_number,
    card_holder: map.card_holder || defaultSettings.card_holder,
    telegram_admin: map.telegram_admin || defaultSettings.telegram_admin,
    contest_active: map.contest_active === '1',
    winner_id: map.winner_id ? Number(map.winner_id) : null,
  };
}

export function updateSettings(updates) {
  const upsert = db.prepare(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
  );
  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined && value !== null) {
      upsert.run(key, String(value));
    }
  }
  return getSettings();
}
