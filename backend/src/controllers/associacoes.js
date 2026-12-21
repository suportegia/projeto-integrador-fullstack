const {ApiError}=require('../validation');
module.exports=(db,produtos,fornecedores)=>({
  list:()=>db.prepare('SELECT a.produto_id,a.fornecedor_id,p.nome AS produto,f.nome AS fornecedor,f.cnpj FROM produto_fornecedor a JOIN produtos p ON p.id=a.produto_id JOIN fornecedores f ON f.id=a.fornecedor_id ORDER BY a.produto_id,a.fornecedor_id').all(),
  fornecedores:(id)=>{produtos.get(id);return db.prepare('SELECT f.* FROM fornecedores f JOIN produto_fornecedor a ON a.fornecedor_id=f.id WHERE a.produto_id=?').all(id)},
  produtos:(id)=>{fornecedores.get(id);return db.prepare('SELECT p.* FROM produtos p JOIN produto_fornecedor a ON a.produto_id=p.id WHERE a.fornecedor_id=?').all(id)},
  create:(p,f)=>{produtos.get(p);fornecedores.get(f);if(db.prepare('SELECT 1 FROM produto_fornecedor WHERE produto_id=? AND fornecedor_id=?').get(p,f))throw new ApiError(409,'Fornecedor já está associado a este produto!');db.prepare('INSERT INTO produto_fornecedor VALUES(?,?)').run(p,f);return {mensagem:'Fornecedor associado com sucesso ao produto!',produto_id:p,fornecedor_id:f}},
  remove:(p,f)=>{if(!db.prepare('DELETE FROM produto_fornecedor WHERE produto_id=? AND fornecedor_id=?').run(p,f).changes)throw new ApiError(404,'Associação não encontrada');return {mensagem:'Fornecedor desassociado com sucesso!'}}
});
