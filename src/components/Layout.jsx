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
      <Topo />
      <div className="layout-conteudo">
        <Outlet />
      </div>
      <Rodape />
    </div>
  )
}
