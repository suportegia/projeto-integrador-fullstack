import { useEffect, useState } from 'react'
import { api } from '../api'
import Aviso from '../components/Aviso.jsx'

export default function Associacoes() {
  const [produtos, setProdutos] = useState([])
  const [fornecedores, setFornecedores] = useState([])
  const [associacoes, setAssociacoes] = useState([])
  const [produtoId, setProdutoId] = useState('')
  const [fornecedorId, setFornecedorId] = useState('')
  const [consultaProduto, setConsultaProduto] = useState('')
  const [consultaFornecedor, setConsultaFornecedor] = useState('')
  const [fornecedoresDoProduto, setFornecedoresDoProduto] = useState([])
  const [produtosDoFornecedor, setProdutosDoFornecedor] = useState([])
  const [aviso, setAviso] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [desvincular, setDesvincular] = useState(null)

  async function carregar() {
    setCarregando(true)
    try {
      const [listaProdutos, listaFornecedores, listaAssociacoes] = await Promise.all([
        api('/api/produtos'),
        api('/api/fornecedores'),
        api('/api/associacoes'),
      ])
      setProdutos(listaProdutos)
      setFornecedores(listaFornecedores)
      setAssociacoes(listaAssociacoes)
    } catch (erro) {
      setAviso({ tipo: 'erro', texto: erro.message, erros: erro.erros })
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => { carregar() }, [])

  async function vincular(evento) {
    evento.preventDefault()
    if (!produtoId || !fornecedorId) {
      setAviso({ tipo: 'erro', texto: 'Selecione um produto e um fornecedor.' })
      return
    }
    setSalvando(true)
    setAviso(null)
    try {
      const resposta = await api('/api/associacoes', {
        method: 'POST',
        body: JSON.stringify({ produto_id: Number(produtoId), fornecedor_id: Number(fornecedorId) }),
      })
      setAviso({ tipo: 'sucesso', texto: resposta.mensagem || 'Vínculo criado.' })
      setProdutoId('')
      setFornecedorId('')
      await carregar()
      if (consultaProduto) await consultarProduto(consultaProduto)
      if (consultaFornecedor) await consultarFornecedor(consultaFornecedor)
    } catch (erro) {
      setAviso({ tipo: 'erro', texto: erro.message, erros: erro.erros })
    } finally {
      setSalvando(false)
    }
  }

  async function consultarProduto(id) {
    setConsultaProduto(id)
    if (!id) {
      setFornecedoresDoProduto([])
      return
    }
    try {
      setFornecedoresDoProduto(await api(`/api/produtos/${id}/fornecedores`))
    } catch (erro) {
      setAviso({ tipo: 'erro', texto: erro.message, erros: erro.erros })
    }
  }

  async function consultarFornecedor(id) {
    setConsultaFornecedor(id)
    if (!id) {
      setProdutosDoFornecedor([])
      return
    }
    try {
      setProdutosDoFornecedor(await api(`/api/fornecedores/${id}/produtos`))
    } catch (erro) {
      setAviso({ tipo: 'erro', texto: erro.message, erros: erro.erros })
    }
  }

  async function confirmarDesvinculo(item) {
    setSalvando(true)
    setAviso(null)
    try {
      const resposta = await api(`/api/associacoes/${item.produto_id}/${item.fornecedor_id}`, { method: 'DELETE' })
      setAviso({ tipo: 'sucesso', texto: resposta.mensagem || 'Vínculo removido.' })
      setDesvincular(null)
      await carregar()
      if (consultaProduto) await consultarProduto(consultaProduto)
      if (consultaFornecedor) await consultarFornecedor(consultaFornecedor)
    } catch (erro) {
      setAviso({ tipo: 'erro', texto: erro.message, erros: erro.erros })
    } finally {
      setSalvando(false)
    }
  }

  return (
    <section className="painel">
      <div className="painel-topo">
        <div>
          <h2>Associação produto e fornecedor</h2>
          <p>Vincule, consulte e desvincule fornecedores dos produtos.</p>
        </div>
      </div>

      <Aviso tipo={aviso?.tipo} texto={aviso?.texto} erros={aviso?.erros} />

      <form className="formulario" onSubmit={vincular}>
        <h3>Novo vínculo</h3>
        <div className="grade">
          <label className="campo" htmlFor="associacao-produto">
            Produto
            <select id="associacao-produto" value={produtoId} onChange={(e) => setProdutoId(e.target.value)}>
              <option value="">Selecione</option>
              {produtos.map((produto) => (
                <option key={produto.id} value={produto.id}>{produto.id} · {produto.nome}</option>
              ))}
            </select>
          </label>
          <label className="campo" htmlFor="associacao-fornecedor">
            Fornecedor
            <select id="associacao-fornecedor" value={fornecedorId} onChange={(e) => setFornecedorId(e.target.value)}>
              <option value="">Selecione</option>
              {fornecedores.map((fornecedor) => (
                <option key={fornecedor.id} value={fornecedor.id}>{fornecedor.id} · {fornecedor.nome}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="acoes">
          <button type="submit" disabled={salvando}>Vincular</button>
        </div>
      </form>

      <div className="consultas">
        <label className="campo" htmlFor="consulta-produto">
          Fornecedores de um produto
          <select id="consulta-produto" value={consultaProduto} onChange={(e) => consultarProduto(e.target.value)}>
            <option value="">Selecione um produto</option>
            {produtos.map((produto) => (
              <option key={produto.id} value={produto.id}>{produto.nome}</option>
            ))}
          </select>
        </label>
        <label className="campo" htmlFor="consulta-fornecedor">
          Produtos de um fornecedor
          <select id="consulta-fornecedor" value={consultaFornecedor} onChange={(e) => consultarFornecedor(e.target.value)}>
            <option value="">Selecione um fornecedor</option>
            {fornecedores.map((fornecedor) => (
              <option key={fornecedor.id} value={fornecedor.id}>{fornecedor.nome}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="resultados">
        <article>
          <h3>Fornecedores vinculados</h3>
          {consultaProduto && fornecedoresDoProduto.length === 0 && <p>Nenhum fornecedor vinculado.</p>}
          <ul>
            {fornecedoresDoProduto.map((fornecedor) => (
              <li key={fornecedor.id}>{fornecedor.nome} · {fornecedor.cnpj}</li>
            ))}
          </ul>
        </article>
        <article>
          <h3>Produtos vinculados</h3>
          {consultaFornecedor && produtosDoFornecedor.length === 0 && <p>Nenhum produto vinculado.</p>}
          <ul>
            {produtosDoFornecedor.map((produto) => (
              <li key={produto.id}>{produto.nome} · {produto.categoria}</li>
            ))}
          </ul>
        </article>
      </div>

      {carregando ? <p>Carregando associações...</p> : (
        <div className="tabela-wrap">
          <table>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Fornecedor</th>
                <th>CNPJ</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {associacoes.length === 0 && (
                <tr><td colSpan="4">Nenhuma associação cadastrada.</td></tr>
              )}
              {associacoes.map((item) => {
                const chave = `${item.produto_id}-${item.fornecedor_id}`
                return (
                  <tr key={chave}>
                    <td>{item.produto}</td>
                    <td>{item.fornecedor}</td>
                    <td>{item.cnpj}</td>
                    <td className="acoes-linha">
                      {desvincular === chave ? (
                        <>
                          <button type="button" className="perigo" disabled={salvando} onClick={() => confirmarDesvinculo(item)}>Confirmar desvínculo</button>
                          <button type="button" className="secundario" onClick={() => setDesvincular(null)}>Manter</button>
                        </>
                      ) : (
                        <button type="button" className="perigo" onClick={() => setDesvincular(chave)}>Desvincular</button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
