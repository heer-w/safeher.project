// database.js — SQLite setup using better-sqlite3
const Database = require('better-sqlite3');
const path = require('path');

// The database file will be created automatically in the project root
const db = new Database(path.join(__dirname, 'safeher.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

// ─── CREATE TABLES ─────────────────────────────────────────────────────────────

// 1. Voices of Courage — anonymous stories submitted by users
db.exec(`
  CREATE TABLE IF NOT EXISTS voices (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    category   TEXT    NOT NULL,
    story      TEXT    NOT NULL,
    created_at DATETIME DEFAULT (datetime('now','localtime'))
  )
`);

// 2. Trusted Contacts — contacts saved by users for location sharing
db.exec(`
  CREATE TABLE IF NOT EXISTS trusted_contacts (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT NOT NULL,
    contact_info TEXT NOT NULL,
    created_at   DATETIME DEFAULT (datetime('now','localtime'))
  )
`);

// 3. SOS Logs — every time the SOS button is triggered
db.exec(`
  CREATE TABLE IF NOT EXISTS sos_logs (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    latitude     REAL,
    longitude    REAL,
    triggered_at DATETIME DEFAULT (datetime('now','localtime'))
  )
`);

// 4. Location Shares — when a user shares their location with a contact
db.exec(`
  CREATE TABLE IF NOT EXISTS location_shares (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    contact_name TEXT,
    contact_info TEXT,
    message      TEXT,
    latitude     REAL,
    longitude    REAL,
    shared_at    DATETIME DEFAULT (datetime('now','localtime'))
  )
`);

console.log('✅  Database ready — safeher.db');

module.exports = db;
