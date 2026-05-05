const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'inmobiliaria.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS propiedades (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo        TEXT    NOT NULL,
    titulo      TEXT    NOT NULL,
    precio      REAL    NOT NULL,
    ubicacion   TEXT    NOT NULL,
    ciudad      TEXT    NOT NULL DEFAULT 'Santa Marta',
    habitaciones INTEGER NOT NULL DEFAULT 0,
    banos       INTEGER NOT NULL DEFAULT 1,
    area        REAL    NOT NULL,
    parqueadero INTEGER NOT NULL DEFAULT 0,
    piso        INTEGER,
    descripcion TEXT,
    imagenes    TEXT    NOT NULL DEFAULT '[]',
    destacada   INTEGER NOT NULL DEFAULT 0,
    disponible  INTEGER NOT NULL DEFAULT 1,
    estrato     INTEGER,
    administracion REAL,
    caracteristicas TEXT NOT NULL DEFAULT '[]',
    creado_en   TEXT    NOT NULL DEFAULT (datetime('now'))
  );
`);

module.exports = db;
