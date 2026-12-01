import './style.css'
import { useEffect } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../contexts/auth.js'
import AdminResumo from './Resumo.jsx'
import AdminPedidos from './Pedidos.jsx'
import AdminVender from './Vender.jsx'
import AdminProdutos from './Produtos.jsx'
import AdminEstoque from './Estoque.jsx'
import AdminCompras from './Compras.jsx'
import AdminCategorias from './Categorias.jsx'
import AdminPaginaInicial from './PaginaInicial.jsx'
import AdminClientes from './Clientes.jsx'
import AdminAdmins from './Admins.jsx'
import AdminLoja from './Loja.jsx'
import AdminTextos from './Textos.jsx'

const ABAS = [
  { id: 'resumo', nome: 'Resumo', Componente: AdminResumo },
  { id: 'pedidos', nome: 'Pedidos', Componente: AdminPedidos },
  { id: 'vender', nome: 'Vender na loja', Componente: AdminVender },
  { id: 'produtos', nome: 'Produtos', Componente: AdminProdutos },
  { id: 'estoque', nome: 'Estoque', Componente: AdminEstoque },
  { id: 'compras', nome: 'Compras', Componente: AdminCompras },
  { id: 'categorias', nome: 'Categorias', Componente: AdminCategorias },
  { id: 'inicio', nome: 'Página inicial', Componente: AdminPaginaInicial },
  { id: 'textos', nome: 'Textos', Componente: AdminTextos },
  { id: 'clientes', nome: 'Clientes', Componente: AdminClientes },
  { id: 'admins', nome: 'Admins', Componente: AdminAdmins },
  { id: 'loja', nome: 'Dados da loja', Componente: AdminLoja },
]

export default function Admin() {
  const { usuario, carregando, isAdmin } = useAuth()
  // A aba fica na URL (?aba=produtos): recarregar a página mantém a aba aberta.
  const [params, setParams] = useSearchParams()
  // ?aba=carrossel (endereço antigo) abre a Página inicial
  const pedida = params.get('aba') === 'carrossel' ? 'inicio' : params.get('aba')
  const aba = ABAS.find(a => a.id === pedida) || ABAS[0]
  const irPara = (id) => setParams(id === ABAS[0].id ? {} : { aba: id })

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

      <label className="admin-seletor">
        <span className="sr-only">Seção do painel</span>
        <select value={aba.id} onChange={(e) => irPara(e.target.value)}>
          {ABAS.map(a => <option key={a.id} value={a.id}>{a.nome}</option>)}
        </select>
      </label>

      <nav className="vm-abas admin-abas" aria-label="Seções do painel">
        {ABAS.map(a => (
          <button
            key={a.id}
            className={`vm-aba ${aba.id === a.id ? 'ativa' : ''}`}
            aria-current={aba.id === a.id ? 'page' : undefined}
            onClick={() => irPara(a.id)}
          >
            {a.nome}
          </button>
        ))}
      </nav>
      {/* key: cada troca de aba monta a seção de novo e busca os dados atualizados */}
      <Componente key={aba.id} irPara={irPara} />
    </main>
  )
}
