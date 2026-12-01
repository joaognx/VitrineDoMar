import './style.css'
import { useEffect } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import {
  LayoutDashboard, ClipboardList, Store, Shirt, Boxes, Truck, Tags, Home, FileText, Settings, Users, ShieldCheck, Palette,
} from 'lucide-react'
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
import AdminAparencia from './Aparencia.jsx'

// Menu do painel, em grupos
const GRUPOS = [
  { nome: 'Vendas', itens: [
    { id: 'resumo', nome: 'Resumo', Icone: LayoutDashboard, Componente: AdminResumo },
    { id: 'pedidos', nome: 'Pedidos', Icone: ClipboardList, Componente: AdminPedidos },
    { id: 'vender', nome: 'Vender na loja', Icone: Store, Componente: AdminVender },
  ] },
  { nome: 'Catálogo', itens: [
    { id: 'produtos', nome: 'Produtos', Icone: Shirt, Componente: AdminProdutos },
    { id: 'estoque', nome: 'Estoque', Icone: Boxes, Componente: AdminEstoque },
    { id: 'compras', nome: 'Compras', Icone: Truck, Componente: AdminCompras },
    { id: 'categorias', nome: 'Categorias', Icone: Tags, Componente: AdminCategorias },
  ] },
  { nome: 'Loja', itens: [
    { id: 'inicio', nome: 'Página inicial', Icone: Home, Componente: AdminPaginaInicial },
    { id: 'textos', nome: 'Textos', Icone: FileText, Componente: AdminTextos },
    { id: 'aparencia', nome: 'Aparência', Icone: Palette, Componente: AdminAparencia },
    { id: 'loja', nome: 'Dados da loja', Icone: Settings, Componente: AdminLoja },
  ] },
  { nome: 'Pessoas', itens: [
    { id: 'clientes', nome: 'Clientes', Icone: Users, Componente: AdminClientes },
    { id: 'admins', nome: 'Administradores', Icone: ShieldCheck, Componente: AdminAdmins },
  ] },
]
const ABAS = GRUPOS.flatMap((g) => g.itens)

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
    <main className="admin-painel">
      <aside className="admin-menu" aria-label="Menu do painel">
        <p className="admin-menu-titulo">Painel da loja</p>
        <nav>
          {GRUPOS.map((g) => (
            <div key={g.nome} className="admin-menu-grupo">
              <span className="admin-menu-grupo-nome">{g.nome}</span>
              <ul>
                {g.itens.map((item) => {
                  const Icone = item.Icone
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`admin-menu-item ${aba.id === item.id ? 'ativo' : ''}`}
                        aria-current={aba.id === item.id ? 'page' : undefined}
                        onClick={() => irPara(item.id)}
                      >
                        <Icone size={18} aria-hidden="true" />
                        {item.nome}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <div className="admin-conteudo">
        <label className="admin-seletor">
          <span className="admin-menu-titulo">Painel da loja</span>
          <select value={aba.id} onChange={(e) => irPara(e.target.value)} aria-label="Seção do painel">
            {GRUPOS.map((g) => (
              <optgroup key={g.nome} label={g.nome}>
                {g.itens.map((item) => <option key={item.id} value={item.id}>{item.nome}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <h1 className="admin-secao-titulo">{aba.nome}</h1>
        {/* key: cada troca de seção monta de novo e busca os dados atualizados */}
        <Componente key={aba.id} irPara={irPara} />
      </div>
    </main>
  )
}
