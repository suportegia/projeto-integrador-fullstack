const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '')

export function validarFornecedor(form) {
  const dados = {
    nome: texto(form.nome),
    cnpj: texto(form.cnpj),
    endereco: texto(form.endereco),
    telefone: texto(form.telefone),
    email: texto(form.email),
    contato: texto(form.contato),
  }
  const erros = {}
  for (const [campo, valor] of Object.entries(dados)) {
    if (!valor) erros[campo] = 'Campo obrigatório'
  }
  const cnpj = dados.cnpj.replace(/[./-]/g, '')
  const telefone = dados.telefone.replace(/[()\s+-]/g, '')
  if (dados.cnpj && !/^\d{14}$/.test(cnpj)) erros.cnpj = 'Informe 14 dígitos'
  if (dados.telefone && !/^\d{10,13}$/.test(telefone)) erros.telefone = 'Telefone inválido'
  if (dados.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dados.email)) erros.email = 'E-mail inválido'
  return { dados: { ...dados, cnpj, telefone }, erros }
}

export function validarProduto(form) {
  const quantidadeTexto = String(form.quantidade ?? '').trim()
  const precoTexto = String(form.preco ?? '').trim()
  const dados = {
    nome: texto(form.nome),
    descricao: texto(form.descricao),
    categoria: texto(form.categoria),
    codigo_barras: texto(form.codigo_barras) || null,
    quantidade: quantidadeTexto === '' ? 0 : Number(quantidadeTexto),
    validade: texto(form.validade) || null,
    imagem: texto(form.imagem) || null,
    preco: precoTexto === '' ? null : Number(precoTexto.replace(',', '.')),
  }
  const erros = {}
  for (const campo of ['nome', 'descricao', 'categoria']) {
    if (!dados[campo]) erros[campo] = 'Campo obrigatório'
  }
  if (dados.codigo_barras && !/^\d+$/.test(dados.codigo_barras)) erros.codigo_barras = 'Use apenas dígitos'
  if (!Number.isSafeInteger(dados.quantidade) || dados.quantidade < 0) erros.quantidade = 'Informe um inteiro não negativo'
  if (dados.preco !== null && (!Number.isFinite(dados.preco) || dados.preco < 0)) erros.preco = 'Informe um preço não negativo'
  if (dados.validade && (!/^\d{4}-\d{2}-\d{2}$/.test(dados.validade) || Number.isNaN(Date.parse(dados.validade)) || new Date(dados.validade).toISOString().slice(0, 10) !== dados.validade)) {
    erros.validade = 'Data inválida (AAAA-MM-DD)'
  }
  if (dados.imagem && !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(dados.imagem)) {
    erros.imagem = 'Use uma imagem PNG, JPEG ou WebP'
  }
  return { dados, erros }
}

export function temErros(erros) {
  return Object.keys(erros).length > 0
}
