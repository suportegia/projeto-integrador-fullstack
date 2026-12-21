import { useEffect, useState } from 'react'
import { api } from '../api'
import { temErros, validarFornecedor } from '../validacao'
import Aviso from '../components/Aviso.jsx'

const vazio = {
  nome: '',
  cnpj: '',
  endereco: '',
  telefone: '',
  email: '',
  contato: '',
}

export default function Fornecedores() {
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
      setLista(await api('/api/fornecedores'))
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

  function iniciarEdicao(fornecedor) {
    setEditando(fornecedor.id)
    setExcluirId(null)
    setErros({})
    setAviso(null)
    setForm({
      nome: fornecedor.nome || '',
      cnpj: fornecedor.cnpj || '',
      endereco: fornecedor.endereco || '',
      telefone: fornecedor.telefone || '',
      email: fornecedor.email || '',
      contato: fornecedor.contato || '',
    })
  }

  function cancelar() {
    setEditando(null)
    setForm(vazio)
    setErros({})
  }

  async function salvar(evento) {
    evento.preventDefault()
    const { dados, erros: falhas } = validarFornecedor(form)
    setErros(falhas)
    if (temErros(falhas)) {
      setAviso({ tipo: 'erro', texto: 'Revise os campos destacados.', erros: falhas })
      return
    }
    setSalvando(true)
    setAviso(null)
    try {
      const resposta = editando
        ? await api(`/api/fornecedores/${editando}`, { method: 'PUT', body: JSON.stringify(dados) })
        : await api('/api/fornecedores', { method: 'POST', body: JSON.stringify(dados) })
      setAviso({ tipo: 'sucesso', texto: resposta.mensagem || (editando ? 'Fornecedor atualizado.' : 'Fornecedor cadastrado.') })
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
      const resposta = await api(`/api/fornecedores/${id}`, { method: 'DELETE' })
      setAviso({ tipo: 'sucesso', texto: resposta.mensagem || 'Fornecedor excluído.' })
      if (editando === id) cancelar()
      setExcluirId(null)
      await carregar()
    } catch (erro) {
      setAviso({ tipo: 'erro', texto: erro.message, erros: erro.erros })
    } finally {
      setSalvando(false)
    }
  }

  const filtrados = lista.filter((fornecedor) => {
    const termo = busca.trim().toLowerCase()
    if (!termo) return true
    return [fornecedor.nome, fornecedor.cnpj, fornecedor.email, fornecedor.contato]
      .filter(Boolean)
      .some((valor) => String(valor).toLowerCase().includes(termo))
  })

  return (
    <section className="painel">
      <div className="painel-topo">
        <div>
          <h2>Fornecedores</h2>
          <p>Cadastre, consulte, altere e exclua os fornecedores.</p>
        </div>
        <label className="busca">
          Consultar
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Nome, CNPJ ou e-mail" />
        </label>
      </div>

      <Aviso tipo={aviso?.tipo} texto={aviso?.texto} erros={aviso?.erros} />

      <form className="formulario" onSubmit={salvar} noValidate>
        <h3>{editando ? `Alterar fornecedor #${editando}` : 'Cadastrar fornecedor'}</h3>
        <div className="grade">
          <Campo id="fornecedor-nome" rotulo="Nome" erro={erros.nome}>
            <input id="fornecedor-nome" value={form.nome} onChange={(e) => alterar('nome', e.target.value)} />
          </Campo>
          <Campo id="fornecedor-cnpj" rotulo="CNPJ" erro={erros.cnpj}>
            <input id="fornecedor-cnpj" inputMode="numeric" value={form.cnpj} onChange={(e) => alterar('cnpj', e.target.value)} />
          </Campo>
          <Campo id="fornecedor-telefone" rotulo="Telefone" erro={erros.telefone}>
            <input id="fornecedor-telefone" value={form.telefone} onChange={(e) => alterar('telefone', e.target.value)} />
          </Campo>
          <Campo id="fornecedor-email" rotulo="E-mail" erro={erros.email}>
            <input id="fornecedor-email" type="email" value={form.email} onChange={(e) => alterar('email', e.target.value)} />
          </Campo>
          <Campo id="fornecedor-contato" rotulo="Contato" erro={erros.contato}>
            <input id="fornecedor-contato" value={form.contato} onChange={(e) => alterar('contato', e.target.value)} />
          </Campo>
          <Campo id="fornecedor-endereco" rotulo="Endereço" erro={erros.endereco}>
            <input id="fornecedor-endereco" value={form.endereco} onChange={(e) => alterar('endereco', e.target.value)} />
          </Campo>
        </div>
        <div className="acoes">
          <button type="submit" disabled={salvando}>{editando ? 'Salvar alteração' : 'Cadastrar fornecedor'}</button>
          {editando && <button type="button" className="secundario" onClick={cancelar}>Cancelar</button>}
        </div>
      </form>

      {carregando ? <p>Carregando fornecedores...</p> : (
        <div className="tabela-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Fornecedor</th>
                <th>CNPJ</th>
                <th>Contato</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtrados.length === 0 && (
                <tr><td colSpan="5">Nenhum fornecedor encontrado.</td></tr>
              )}
              {filtrados.map((fornecedor) => (
                <tr key={fornecedor.id}>
                  <td>{fornecedor.id}</td>
                  <td>
                    <strong>{fornecedor.nome}</strong>
                    <span className="apoio">{fornecedor.email}</span>
                  </td>
                  <td>{fornecedor.cnpj}</td>
                  <td>
                    {fornecedor.contato}
                    <span className="apoio">{fornecedor.telefone}</span>
                  </td>
                  <td className="acoes-linha">
                    <button type="button" className="secundario" onClick={() => iniciarEdicao(fornecedor)}>Alterar</button>
                    {excluirId === fornecedor.id ? (
                      <>
                        <button type="button" className="perigo" disabled={salvando} onClick={() => excluir(fornecedor.id)}>Confirmar exclusão</button>
                        <button type="button" className="secundario" onClick={() => setExcluirId(null)}>Manter</button>
                      </>
                    ) : (
                      <button type="button" className="perigo" onClick={() => setExcluirId(fornecedor.id)}>Excluir</button>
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
