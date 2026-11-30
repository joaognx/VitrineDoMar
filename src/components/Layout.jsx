import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Topo from './Topo.jsx'
import Rodape from './Rodapé.jsx'

export default function Layout() {
  const { pathname } = useLocation()

  // Volta ao topo ao trocar de página.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="layout">
      <a href="#conteudo" className="pular-conteudo">Pular para o conteúdo</a>
      <Topo />
      <div className="layout-conteudo" id="conteudo" tabIndex={-1}>
        <Outlet />
      </div>
      <Rodape />
    </div>
  )
}
