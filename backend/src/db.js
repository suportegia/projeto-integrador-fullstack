const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');
function openDb(file = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'estoque.sqlite')) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive:true });
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS fornecedores (
      id INTEGER PRIMARY KEY, nome TEXT NOT NULL, cnpj TEXT NOT NULL UNIQUE,
      endereco TEXT NOT NULL, telefone TEXT NOT NULL, email TEXT NOT NULL, contato TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS produtos (
      id INTEGER PRIMARY KEY, nome TEXT NOT NULL, codigo_barras TEXT UNIQUE,
      descricao TEXT NOT NULL, quantidade INTEGER NOT NULL DEFAULT 0 CHECK(quantidade>=0),
      categoria TEXT NOT NULL, validade TEXT, imagem TEXT, preco REAL CHECK(preco>=0)
    );
    CREATE TABLE IF NOT EXISTS produto_fornecedor (
      produto_id INTEGER NOT NULL REFERENCES produtos(id) ON DELETE CASCADE,
      fornecedor_id INTEGER NOT NULL REFERENCES fornecedores(id) ON DELETE CASCADE,
      PRIMARY KEY(produto_id, fornecedor_id)
    );
  `);
  return db;
}
function seed(db) {
  if (db.prepare('SELECT COUNT(*) AS n FROM produtos').get().n ||
      db.prepare('SELECT COUNT(*) AS n FROM fornecedores').get().n) return;
  db.exec('BEGIN');
  try {
    const f = db.prepare('INSERT INTO fornecedores(nome,cnpj,endereco,telefone,email,contato) VALUES(?,?,?,?,?,?)')
      .run('Fornecedor Exemplo (fictício)','11222333000181','Endereço fictício','32900000000','contato@example.com','Contato de teste').lastInsertRowid;
    const p = db.prepare('INSERT INTO produtos(nome,codigo_barras,descricao,quantidade,categoria,preco) VALUES(?,?,?,?,?,?)')
      .run('Caneta demonstrativa','7890000000001','Produto fictício para avaliação',25,'Papelaria',2.5).lastInsertRowid;
    db.prepare('INSERT INTO produto_fornecedor VALUES(?,?)').run(p,f);
    db.exec('COMMIT');
  } catch(e) {db.exec('ROLLBACK');throw e;}
}
module.exports = {openDb, seed};
