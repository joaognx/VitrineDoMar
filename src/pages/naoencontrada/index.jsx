import { Link } from 'react-router-dom'
import { useEffect } from 'react'

export default function NaoEncontrada({ erro = false }) {
  useEffect(() => { document.title = 'Página não encontrada – Vitrine do Mar' }, [])

  return (
    <main className="vm-pagina vm-vazio">
      <h1 className="vm-titulo">{erro ? 'Ops, algo deu errado' : 'Página não encontrada'}</h1>
      <p>
        {erro
          ? 'Tivemos um problema ao abrir esta página. Tente recarregar.'
          : 'O endereço que você acessou não existe ou o produto saiu da vitrine.'}
      </p>
      {/* errorElement fica fora do Layout, então usa <a> para recarregar tudo */}
      {erro ? <a href="/" className="vm-btn">Voltar para o início</a> : <Link to="/" className="vm-btn">Voltar para o início</Link>}
    </main>
  )
}
