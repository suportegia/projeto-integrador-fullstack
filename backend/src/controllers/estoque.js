const { ApiError } = require('../validation');

function limiteInformado(valor) {
  if (valor === null || valor === undefined || valor === '') return 10;
  if (!/^\d+$/.test(String(valor))) throw new ApiError(400, 'Limite inválido', { limite: 'Informe um inteiro não negativo' });
  const limite = Number(valor);
  if (!Number.isSafeInteger(limite)) throw new ApiError(400, 'Limite inválido', { limite: 'Informe um inteiro não negativo' });
  return limite;
}

module.exports = (db) => ({
  resumo() {
    const row = db.prepare(`
      SELECT
        COUNT(*) AS produtos_cadastrados,
        COALESCE(SUM(quantidade), 0) AS quantidade_total,
        COALESCE(SUM(CASE WHEN quantidade = 0 THEN 1 ELSE 0 END), 0) AS produtos_sem_estoque
      FROM produtos
    `).get();
    return {
      produtos_cadastrados: Number(row.produtos_cadastrados),
      quantidade_total: Number(row.quantidade_total),
      produtos_sem_estoque: Number(row.produtos_sem_estoque),
    };
  },
  baixo(limiteQuery) {
    const limite = limiteInformado(limiteQuery);
    const produtos = db.prepare('SELECT * FROM produtos WHERE quantidade <= ? ORDER BY quantidade, id').all(limite);
    return { limite, produtos };
  },
});
