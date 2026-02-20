const Database = require('better-sqlite3');
const path = require('path');

// Create / open the SQLite database file
const dbPath = path.join(__dirname, 'notes.db');
const db = new Database(dbPath);

// Enable WAL mode for better concurrent read performance
db.pragma('journal_mode = WAL');

// Create the notes table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id          TEXT PRIMARY KEY,
    title       TEXT NOT NULL,
    content     TEXT NOT NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

console.log('✅ SQLite database initialized');

module.exports = db;
