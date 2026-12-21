import { useEffect, useState } from 'react'
import { api } from '../api'
import { temErros, validarProduto } from '../validacao'
import Aviso from '../components/Aviso.jsx'

const vazio = {
  nome: '',
  descricao: '',
  categoria: '',
  codigo_barras: '',
  quantidade: '0',
  preco: '',
  validade: '',
  imagem: '',
}

export default function Produtos() {
  const [lista, setLista] = useState([])
  const [form, setForm] = useState(vazio)
  const [editando, setEditando] = useState(null)
  const [busca, setBusca] = useState('')
  const [erros, setErros] = useState({})
  const [aviso, setAviso] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [excluirId, setExcluirId] = useState(null)

  async function carregar() {
    setCarregando(true)
    try {
      setLista(await api('/api/produtos'))
    } catch (erro) {
      setAviso({ tipo: 'erro', texto: erro.message, erros: erro.erros })
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => { carregar() }, [])

  function alterar(campo, valor) {
    setForm((atual) => ({ ...atual, [campo]: valor }))
  }

  function iniciarEdicao(produto) {
    setEditando(produto.id)
    setExcluirId(null)
    setErros({})
    setAviso(null)
    setForm({
      nome: produto.nome || '',
      descricao: produto.descricao || '',
      categoria: produto.categoria || '',
      codigo_barras: produto.codigo_barras || '',
      quantidade: String(produto.quantidade ?? 0),
      preco: produto.preco === null || produto.preco === undefined ? '' : String(produto.preco),
      validade: produto.validade || '',
      imagem: produto.imagem || '',
    })
  }

  function cancelar() {
    setEditando(null)
    setForm(vazio)
    setErros({})
  }

  async function lerImagem(evento) {
    const arquivo = evento.target.files?.[0]
    if (!arquivo) return
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(arquivo.type)) {
      setErros((atual) => ({ ...atual, imagem: 'Use uma imagem PNG, JPEG ou WebP' }))
      return
    }
    if (arquivo.size > 700 * 1024) {
      setErros((atual) => ({ ...atual, imagem: 'A imagem deve ter até 700 KB' }))
      return
    }
    const leitor = new FileReader()
    leitor.onload = () => alterar('imagem', String(leitor.result || ''))
    leitor.readAsDataURL(arquivo)
  }

  async function salvar(evento) {
    evento.preventDefault()
    const { dados, erros: falhas } = validarProduto(form)
    setErros(falhas)
    if (temErros(falhas)) {
      setAviso({ tipo: 'erro', texto: 'Revise os campos destacados.', erros: falhas })
      return
    }
    setSalvando(true)
    setAviso(null)
    try {
      const resposta = editando
        ? await api(`/api/produtos/${editando}`, { method: 'PUT', body: JSON.stringify(dados) })
        : await api('/api/produtos', { method: 'POST', body: JSON.stringify(dados) })
      setAviso({ tipo: 'sucesso', texto: resposta.mensagem || (editando ? 'Produto atualizado.' : 'Produto cadastrado.') })
      cancelar()
      await carregar()
    } catch (erro) {
      setErros(erro.erros || {})
      setAviso({ tipo: 'erro', texto: erro.message, erros: erro.erros })
    } finally {
      setSalvando(false)
    }
  }

  async function excluir(id) {
    setSalvando(true)
    setAviso(null)
    try {
      const resposta = await api(`/api/produtos/${id}`, { method: 'DELETE' })
      setAviso({ tipo: 'sucesso', texto: resposta.mensagem || 'Produto excluído.' })
      if (editando === id) cancelar()
      setExcluirId(null)
      await carregar()
    } catch (erro) {
      setAviso({ tipo: 'erro', texto: erro.message, erros: erro.erros })
    } finally {
      setSalvando(false)
    }
  }

  const filtrados = lista.filter((produto) => {
    const termo = busca.trim().toLowerCase()
    if (!termo) return true
    return [produto.nome, produto.categoria, produto.codigo_barras, produto.descricao]
      .filter(Boolean)
      .some((valor) => String(valor).toLowerCase().includes(termo))
  })

  return (
    <section className="painel">
      <div className="painel-topo">
        <div>
          <h2>Produtos</h2>
          <p>Cadastre, consulte, altere e exclua os itens do estoque.</p>
        </div>
        <label className="busca">
          Consultar
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Nome, categoria ou código" />
        </label>
      </div>

      <Aviso tipo={aviso?.tipo} texto={aviso?.texto} erros={aviso?.erros} />

      <form className="formulario" onSubmit={salvar} noValidate>
        <h3>{editando ? `Alterar produto #${editando}` : 'Cadastrar produto'}</h3>
        <div className="grade">
          <Campo id="produto-nome" rotulo="Nome" erro={erros.nome}>
            <input id="produto-nome" value={form.nome} onChange={(e) => alterar('nome', e.target.value)} />
          </Campo>
          <Campo id="produto-categoria" rotulo="Categoria" erro={erros.categoria}>
            <input id="produto-categoria" value={form.categoria} onChange={(e) => alterar('categoria', e.target.value)} />
          </Campo>
          <Campo id="produto-codigo" rotulo="Código de barras" erro={erros.codigo_barras}>
            <input id="produto-codigo" inputMode="numeric" value={form.codigo_barras} onChange={(e) => alterar('codigo_barras', e.target.value)} />
          </Campo>
          <Campo id="produto-quantidade" rotulo="Quantidade" erro={erros.quantidade}>
            <input id="produto-quantidade" inputMode="numeric" value={form.quantidade} onChange={(e) => alterar('quantidade', e.target.value)} />
          </Campo>
          <Campo id="produto-preco" rotulo="Preço" erro={erros.preco}>
            <input id="produto-preco" inputMode="decimal" value={form.preco} onChange={(e) => alterar('preco', e.target.value)} />
          </Campo>
          <Campo id="produto-validade" rotulo="Validade" erro={erros.validade}>
            <input id="produto-validade" type="date" value={form.validade} onChange={(e) => alterar('validade', e.target.value)} />
          </Campo>
        </div>
        <Campo id="produto-descricao" rotulo="Descrição" erro={erros.descricao}>
          <textarea id="produto-descricao" rows="3" value={form.descricao} onChange={(e) => alterar('descricao', e.target.value)} />
        </Campo>
        <Campo id="produto-imagem" rotulo="Imagem opcional" erro={erros.imagem}>
          <input id="produto-imagem" type="file" accept="image/png,image/jpeg,image/webp" onChange={lerImagem} />
        </Campo>
        {form.imagem && <img className="miniatura" src={form.imagem} alt="Prévia do produto" />}
        <div className="acoes">
          <button type="submit" disabled={salvando}>{editando ? 'Salvar alteração' : 'Cadastrar produto'}</button>
          {editando && <button type="button" className="secundario" onClick={cancelar}>Cancelar</button>}
        </div>
      </form>

      {carregando ? <p>Carregando produtos...</p> : (
        <div className="tabela-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Produto</th>
                <th>Categoria</th>
                <th>Qtd.</th>
                <th>Preço</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 && (
                <tr><td colSpan="6">Nenhum produto encontrado.</td></tr>
              )}
              {filtrados.map((produto) => (
                <tr key={produto.id}>
                  <td>{produto.id}</td>
                  <td>
                    <strong>{produto.nome}</strong>
                    <span className="apoio">{produto.descricao}</span>
                  </td>
                  <td>{produto.categoria}</td>
                  <td>{produto.quantidade}</td>
                  <td>{produto.preco === null || produto.preco === undefined ? '—' : Number(produto.preco).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                  <td className="acoes-linha">
                    <button type="button" className="secundario" onClick={() => iniciarEdicao(produto)}>Alterar</button>
                    {excluirId === produto.id ? (
                      <>
                        <button type="button" className="perigo" disabled={salvando} onClick={() => excluir(produto.id)}>Confirmar exclusão</button>
                        <button type="button" className="secundario" onClick={() => setExcluirId(null)}>Manter</button>
                      </>
                    ) : (
                      <button type="button" className="perigo" onClick={() => setExcluirId(produto.id)}>Excluir</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function Campo({ id, rotulo, erro, children }) {
  return (
    <label className={erro ? 'campo campo-erro' : 'campo'} htmlFor={id}>
      {rotulo}
      {children}
      {erro && <span className="erro-campo">{erro}</span>}
    </label>
  )
}
