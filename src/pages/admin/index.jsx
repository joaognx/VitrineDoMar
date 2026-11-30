import './style.css'
import { useEffect } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../contexts/auth.js'
import AdminPedidos from './Pedidos.jsx'
import AdminProdutos from './Produtos.jsx'
import AdminCategorias from './Categorias.jsx'
import AdminCarrossel from './Carrossel.jsx'
import AdminAdmins from './Admins.jsx'

const ABAS = [
  { id: 'pedidos', nome: 'Pedidos', Componente: AdminPedidos },
  { id: 'produtos', nome: 'Produtos', Componente: AdminProdutos },
  { id: 'categorias', nome: 'Categorias', Componente: AdminCategorias },
  { id: 'carrossel', nome: 'Carrossel', Componente: AdminCarrossel },
  { id: 'admins', nome: 'Admins', Componente: AdminAdmins },
]

export default function Admin() {
  const { usuario, carregando, isAdmin } = useAuth()
  // A aba fica na URL (?aba=produtos): recarregar a página mantém a aba aberta.
  const [params, setParams] = useSearchParams()
  const aba = ABAS.find(a => a.id === params.get('aba')) || ABAS[0]

  useEffect(() => { document.title = `${aba.nome} – Painel da loja` }, [aba.nome])

  if (carregando) return <main className="vm-pagina vm-vazio">Carregando…</main>
  if (!usuario) return <Navigate to="/login?voltar=/admin" replace />
  if (!isAdmin) {
    return (
      <main className="vm-pagina vm-vazio">
        <h1 className="vm-titulo">Acesso restrito</h1>
        <p>Esta área é exclusiva da administração da loja.</p>
        <Link to="/" className="vm-btn">Voltar para a loja</Link>
      </main>
    )
  }

  const { Componente } = aba

  return (
    <main className="vm-pagina admin">
      <h1 className="vm-titulo">Painel da loja</h1>
      <nav className="vm-abas" aria-label="Seções do painel">
        {ABAS.map(a => (
          <button
            key={a.id}
            className={`vm-aba ${aba.id === a.id ? 'ativa' : ''}`}
            aria-current={aba.id === a.id ? 'page' : undefined}
            onClick={() => setParams(a.id === 'pedidos' ? {} : { aba: a.id })}
          >
            {a.nome}
          </button>
        ))}
      </nav>
      {/* key: cada troca de aba monta a seção de novo e busca os dados atualizados */}
      <Componente key={aba.id} />
    </main>
  )
}
