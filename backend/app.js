const http=require('node:http');
const {openDb,seed}=require('./src/db');
const {ApiError}=require('./src/validation');
const produtosController=require('./src/controllers/produtos');
const fornecedoresController=require('./src/controllers/fornecedores');
const associacoesController=require('./src/controllers/associacoes');
const estoqueController=require('./src/controllers/estoque');

async function body(req){
  if(!(req.headers['content-type']||'').toLowerCase().startsWith('application/json'))throw new ApiError(415,'Use Content-Type: application/json');
  let size=0, chunks=[];
  for await(const chunk of req){size+=chunk.length;if(size>2*1024*1024)throw new ApiError(413,'Corpo maior que 2 MiB');chunks.push(chunk)}
  try{const x=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!x||typeof x!=='object'||Array.isArray(x))throw Error();return x}catch{throw new ApiError(400,'JSON inválido')}
}
function createServer(db=openDb()){
  const produtos=produtosController(db),fornecedores=fornecedoresController(db),associacoes=associacoesController(db,produtos,fornecedores),estoque=estoqueController(db);
  const server=http.createServer(async(req,res)=>{
    const permitted=process.env.CORS_ORIGIN||'http://localhost:5173';
    if(req.headers.origin===permitted)res.setHeader('Access-Control-Allow-Origin',permitted);
    res.setHeader('Vary','Origin');
    res.setHeader('Access-Control-Allow-Methods','GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers','Content-Type');
    res.setHeader('X-Content-Type-Options','nosniff');
    const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data))};
    try{
      const method=req.method, url=new URL(req.url,'http://localhost'), p=url.pathname.replace(/\/$/,'')||'/';
      if(method==='OPTIONS'){res.writeHead(204);return res.end()}
      if(p==='/'&&method==='GET'){res.writeHead(200,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Olá, Mundo!')}
      if(p==='/api/health'&&method==='GET')return send(200,{status:'ok',projeto:'Projeto Integrador Full Stack'});
      if(p==='/api/estoque/resumo'&&method==='GET')return send(200,estoque.resumo());
      if(p==='/api/estoque/baixo'&&method==='GET')return send(200,estoque.baixo(url.searchParams.get('limite')));
      const id=x=>{const n=Number(x);if(!Number.isSafeInteger(n)||n<=0)throw new ApiError(400,'Identificador inválido');return n};
      let m=p.match(/^\/api\/(produtos|fornecedores)(?:\/(\d+))?$/);
      if(m){
        const c=m[1]==='produtos'?produtos:fornecedores;
        if(method==='GET')return send(200,m[2]?c.get(id(m[2])):c.list());
        if(method==='POST'&&!m[2])return send(201,c.create(await body(req)));
        if(method==='PUT'&&m[2])return send(200,c.update(id(m[2]),await body(req)));
        if(method==='DELETE'&&m[2])return send(200,c.remove(id(m[2])));
        throw new ApiError(405,'Método não permitido');
      }
      if(p==='/api/associacoes'){
        if(method==='GET')return send(200,associacoes.list());
        if(method==='POST'){const b=await body(req);return send(201,associacoes.create(id(b.produto_id),id(b.fornecedor_id)))}
      }
      m=p.match(/^\/api\/associacoes\/(\d+)\/(\d+)$/);
      if(m&&method==='DELETE')return send(200,associacoes.remove(id(m[1]),id(m[2])));
      m=p.match(/^\/api\/produtos\/(\d+)\/fornecedores$/);
      if(m&&method==='GET')return send(200,associacoes.fornecedores(id(m[1])));
      m=p.match(/^\/api\/fornecedores\/(\d+)\/produtos$/);
      if(m&&method==='GET')return send(200,associacoes.produtos(id(m[1])));
      throw new ApiError(404,'Rota não encontrada');
    }catch(e){if(!e.status)console.error(e);if(!res.headersSent)send(e.status||500,{mensagem:e.status?e.message:'Erro interno',...(e.errors?{erros:e.errors}:{})})}
  });
  server.on('close',()=>db.close());return server;
}
if(require.main===module){const db=openDb();if(process.env.DEMO_SEED==='1')seed(db);const server=createServer(db);const port=Number(process.env.PORT||3000);server.listen(port,process.env.HOST||'127.0.0.1',()=>console.log('Servidor rodando na porta '+port));}
module.exports={createServer};
