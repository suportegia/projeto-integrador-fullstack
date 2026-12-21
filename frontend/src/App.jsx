import { useEffect, useState } from 'react'
import { api, apiBase } from './api'
import Produtos from './pages/Produtos.jsx'
import Fornecedores from './pages/Fornecedores.jsx'
import Associacoes from './pages/Associacoes.jsx'

const paginas = [
  { id: 'produtos', rotulo: 'Produtos' },
  { id: 'fornecedores', rotulo: 'Fornecedores' },
  { id: 'associacoes', rotulo: 'Associações' },
]

export default function App() {
  const [pagina, setPagina] = useState('produtos')
  const [apiOk, setApiOk] = useState(null)

  useEffect(() => {
    let ativo = true
    api('/api/health')
      .then(() => { if (ativo) setApiOk(true) })
      .catch(() => { if (ativo) setApiOk(false) })
    return () => { ativo = false }
  }, [])

  return (
    <div className="app">
      <header className="topo">
        <div>
          <p className="marca">Faculdade Gran · Projeto Integrador</p>
          <h1>Controle de Estoque</h1>
          <p className="subtitulo">Cadastro de produtos, fornecedores e vínculos.</p>
        </div>
        <p className={`status ${apiOk === false ? 'status-erro' : ''}`}>
          {apiOk === null && 'Verificando API...'}
          {apiOk === true && 'API conectada'}
          {apiOk === false && 'API indisponível'}
        </p>
      </header>

      <nav className="abas" aria-label="Páginas do sistema">
        {paginas.map((item) => (
          <button
            key={item.id}
            type="button"
            className={pagina === item.id ? 'aba ativa' : 'aba'}
            aria-current={pagina === item.id ? 'page' : undefined}
            onClick={() => setPagina(item.id)}
          >
            {item.rotulo}
          </button>
        ))}
      </nav>

      <main>
        {pagina === 'produtos' && <Produtos />}
        {pagina === 'fornecedores' && <Fornecedores />}
        {pagina === 'associacoes' && <Associacoes />}
      </main>

      <footer className="rodape">
        Dados acadêmicos fictícios. API: {apiBase()}
      </footer>
    </div>
  )
}
