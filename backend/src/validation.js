class ApiError extends Error {
  constructor(status,message,errors) {super(message);this.status=status;this.errors=errors}
}
const txt = v => typeof v === 'string' ? v.trim() : '';
function fornecedor(b) {
  const v = Object.fromEntries(['nome','cnpj','endereco','telefone','email','contato'].map(k=>[k,txt(b[k])]));
  const errors={};
  for(const [k,x] of Object.entries(v)) if(!x) errors[k]='Campo obrigatório';
  v.cnpj=v.cnpj.replace(/[.\/-]/g,'');
  v.telefone=v.telefone.replace(/[()\s+-]/g,'');
  if(!/^\d{14}$/.test(v.cnpj)) errors.cnpj='Informe 14 dígitos';
  if(!/^\d{10,13}$/.test(v.telefone)) errors.telefone='Telefone inválido';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errors.email='E-mail inválido';
  if(Object.keys(errors).length) throw new ApiError(400,'Dados inválidos',errors);
  return v;
}
function produto(b) {
  const v={nome:txt(b.nome),descricao:txt(b.descricao),categoria:txt(b.categoria),
    codigo_barras:txt(b.codigo_barras)||null, quantidade:b.quantidade??0,
    validade:txt(b.validade)||null, imagem:txt(b.imagem)||null, preco:b.preco??null};
  const errors={};
  for(const k of ['nome','descricao','categoria']) if(!v[k]) errors[k]='Campo obrigatório';
  if(v.codigo_barras&&!/^\d+$/.test(v.codigo_barras)) errors.codigo_barras='Use apenas dígitos';
  if(!Number.isSafeInteger(v.quantidade)||v.quantidade<0) errors.quantidade='Informe um inteiro não negativo';
  if(v.preco!==null&&(typeof v.preco!=='number'||!Number.isFinite(v.preco)||v.preco<0)) errors.preco='Informe um preço não negativo';
  if(v.validade&&(!/^\d{4}-\d{2}-\d{2}$/.test(v.validade)||Number.isNaN(Date.parse(v.validade))||new Date(v.validade).toISOString().slice(0,10)!==v.validade)) errors.validade='Data inválida (AAAA-MM-DD)';
  if(v.imagem&&!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v.imagem)) errors.imagem='Use uma imagem PNG, JPEG ou WebP codificada em base64';
  if(Object.keys(errors).length) throw new ApiError(400,'Dados inválidos',errors);
  return v;
}
module.exports={ApiError,fornecedor,produto};
