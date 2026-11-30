import './style.css'
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../../contexts/auth.js'
import AdminPedidos from './Pedidos.jsx'
import AdminProdutos from './Produtos.jsx'
import AdminCategorias from './Categorias.jsx'

const ABAS = [
  { id: 'pedidos', nome: 'Pedidos', Componente: AdminPedidos },
  { id: 'produtos', nome: 'Produtos', Componente: AdminProdutos },
  { id: 'categorias', nome: 'Categorias', Componente: AdminCategorias },
]

export default function Admin() {
  const { usuario, carregando, isAdmin } = useAuth()
  const [aba, setAba] = useState('pedidos')

  useEffect(() => { document.title = 'Painel da loja – Vitrine do Mar' }, [])

  if (carregando) return <main className="vm-pagina vm-vazio">Carregando...</main>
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

  const { Componente } = ABAS.find(a => a.id === aba)

  return (
    <main className="vm-pagina admin">
      <h1 className="vm-titulo">Painel da loja</h1>
      <div className="vm-abas">
        {ABAS.map(a => (
          <button key={a.id} className={`vm-aba ${aba === a.id ? 'ativa' : ''}`} onClick={() => setAba(a.id)}>
            {a.nome}
          </button>
        ))}
      </div>
      <Componente />
    </main>
  )
}
