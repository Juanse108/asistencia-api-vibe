const path = require('path');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

const dbPath = process.env.DB_PATH || path.join(__dirname, 'asistencia.sqlite');

let db;

async function initDb() {
  if (!db) {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });

    await db.exec('PRAGMA foreign_keys = ON;');

    await db.exec(`
      CREATE TABLE IF NOT EXISTS estudiantes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre TEXT NOT NULL,
        codigo TEXT NOT NULL UNIQUE,
        programa TEXT,
        creado_en TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);

    await db.exec(`
      CREATE TABLE IF NOT EXISTS asistencias (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        estudiante_id INTEGER NOT NULL,
        fecha TEXT NOT NULL,
        estado TEXT NOT NULL CHECK (estado IN ('presente', 'ausente', 'justificada')),
        creado_en TEXT NOT NULL DEFAULT (datetime('now')),
        UNIQUE (estudiante_id, fecha),
        FOREIGN KEY (estudiante_id) REFERENCES estudiantes(id)
      );
    `);
  }

  return db;
}

async function getDb() {
  if (!db) {
    await initDb();
  }

  return db;
}

module.exports = {
  initDb,
  getDb
};
