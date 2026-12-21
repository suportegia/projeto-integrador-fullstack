const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createServer}=require('../app');
const {openDb}=require('../src/db');
test('CRUD, validações, vínculo e consultas bidirecionais',async()=>{
 const s=createServer(openDb(':memory:'));await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+s.address().port+'/api/';
 const call=async(method,route,b)=>{const r=await fetch(base+route,{method,headers:{'Content-Type':'application/json'},...(b?{body:JSON.stringify(b)}:{})});return [r.status,await r.json()]};
 try{
 const f={nome:'Fornecedor teste',cnpj:'11.222.333/0001-81',endereco:'Rua teste',telefone:'32900000000',email:'teste@example.com',contato:'Contato'};
 const p={nome:'Produto teste',descricao:'Descrição',categoria:'Papelaria',codigo_barras:'123456',quantidade:2,preco:5};
 assert.equal((await call('POST','fornecedores',{}))[0],400);
 let [status,data]=await call('POST','fornecedores',f);assert.equal(status,201);const fid=data.registro.id;
 assert.equal((await call('POST','fornecedores',f))[0],409);
 assert.equal((await call('GET','fornecedores/'+fid))[1].nome,f.nome);
 assert.equal((await call('PUT','fornecedores/'+fid,{...f,nome:'Alterado'}))[0],200);
 assert.equal((await call('POST','produtos',{...p,quantidade:-1}))[0],400);
 [status,data]=await call('POST','produtos',p);assert.equal(status,201);const pid=data.registro.id;
 assert.equal((await call('POST','produtos',p))[0],409);
 assert.equal((await call('GET','produtos'))[1].length,1);
 assert.equal((await call('PUT','produtos/'+pid,{...p,quantidade:5}))[1].registro.quantidade,5);
 assert.equal((await call('POST','associacoes',{produto_id:pid,fornecedor_id:fid}))[0],201);
 assert.equal((await call('POST','associacoes',{produto_id:pid,fornecedor_id:fid}))[0],409);
 assert.equal((await call('GET','associacoes'))[1].length,1);
 assert.equal((await call('GET','produtos/'+pid+'/fornecedores'))[1][0].id,fid);
 assert.equal((await call('GET','fornecedores/'+fid+'/produtos'))[1][0].id,pid);
 assert.equal((await call('DELETE','associacoes/'+pid+'/'+fid))[0],200);
 assert.equal((await call('GET','associacoes'))[1].length,0);
 assert.equal((await call('DELETE','produtos/'+pid))[0],200);
 assert.equal((await call('DELETE','fornecedores/'+fid))[0],200);
 assert.equal((await call('GET','produtos/'+pid))[0],404);
 }finally{await new Promise(r=>s.close(r))}
});
