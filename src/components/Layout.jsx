import { Outlet, ScrollRestoration } from 'react-router-dom'
import { useMarcarNavegacao } from '../lib/rolagem.js'
import Topo from './Topo.jsx'
import Rodape from './Rodapé.jsx'

export default function Layout() {
  useMarcarNavegacao()
  return (
    <div className="layout">
      <a href="#conteudo" className="pular-conteudo">Pular para o conteúdo</a>
      <Topo />
      <div className="layout-conteudo" id="conteudo" tabIndex={-1}>
        <Outlet />
      </div>
      <Rodape />
      {/* Página nova começa no topo; "voltar" retorna à posição em que estava */}
      <ScrollRestoration />
    </div>
  )
}
