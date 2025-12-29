const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./dados.db', (err) => {
  if (err) {
    console.error('Erro ao abrir banco:', err.message);
  } else {
    console.log('Banco SQLite conectado!');
  }
});


db.run(`
  CREATE TABLE IF NOT EXISTS fechamento (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kmpercorrido REAL,
    lucrokm REAL,
    corridas_pix INTEGER,
    corridas_dinheiro INTEGER,
    lucro_corrida REAL,
    vgasolina REAL,
    dinheiro REAL,
    pix REAL,
    lucro REAL,
    data TEXT
  )
`);
db.run(`
  CREATE TABLE IF NOT EXISTS gastos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT,
    valor REAL,
    data TEXT
  )
`);

module.exports = db;
