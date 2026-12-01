import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import { API_URL } from './config.js'
import { acompanharFetch } from './lib/carregando.js'
import { aplicarTemaGuardado } from './lib/tema.js'
import BarraCarregando from './components/BarraCarregando.jsx'

// Toda busca à API da loja acende a barrinha de carregamento do topo
acompanharFetch(API_URL)

import AuthProvider from './contexts/AuthProvider.jsx'
import CarrinhoProvider from './contexts/CarrinhoProvider.jsx'
import LojaProvider from './contexts/LojaProvider.jsx'
import Layout from './components/Layout.jsx'

import Initial from './pages/initial/index.jsx'
import SobreNos from './pages/sobrenos/index.jsx'
import Trocas from './pages/trocas/index.jsx'
import Contato from './pages/contato/index.jsx'
import Privacidade from './pages/privacidade/index.jsx'
import Categoria from './pages/categorias/index.jsx'
import PaginaBusca from './pages/busca/index.jsx'
import PaginaProduto from './pages/produtos/index.jsx'
import Checkout from './pages/checkout/index.jsx'
import PedidoConfirmado from './pages/pedido/Confirmado.jsx'
import PedidoRetorno from './pages/pedido/Retorno.jsx'
import PedidoPagamento from './pages/pedido/Pagamento.jsx'
import Login from './pages/login/index.jsx'
import Conta from './pages/conta/index.jsx'
import Admin from './pages/admin/index.jsx'
import NaoEncontrada from './pages/naoencontrada/index.jsx'
import PaginaTexto from './components/PaginaTexto.jsx'

// Camada de design (espaçamentos, foco, responsividade). Fica por último para valer sobre os demais estilos.
import './design.css'

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <NaoEncontrada erro />,
    children: [
      { path: '/', element: <Initial /> },
      { path: '/sobre', element: <SobreNos /> },
      { path: '/troca', element: <Trocas /> },
      { path: '/ctt', element: <Contato /> },
      { path: '/priv', element: <Privacidade /> },
      { path: '/medidas', element: <PaginaTexto slug="medidas" /> },
      { path: '/categoria/:slug', element: <Categoria /> },
      { path: '/categoria/:slug/:prodslug', element: <PaginaProduto /> },
      { path: '/produto/:prodslug', element: <PaginaProduto /> },
      { path: '/busca/:termo', element: <PaginaBusca /> },
      { path: '/checkout', element: <Checkout /> },
      { path: '/pedido/confirmado', element: <PedidoConfirmado /> },
      { path: '/pedido/retorno', element: <PedidoRetorno /> },
      { path: '/pedido/:id/pagamento', element: <PedidoPagamento /> },
      { path: '/login', element: <Login /> },
      { path: '/conta', element: <Conta /> },
      { path: '/admin', element: <Admin /> },
      { path: '*', element: <NaoEncontrada /> },
    ],
  },
])

// Cores da loja guardadas da última visita (antes de desenhar a página)
aplicarTemaGuardado()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BarraCarregando />
    <LojaProvider>
      <AuthProvider>
        <CarrinhoProvider>
          <RouterProvider router={router} />
        </CarrinhoProvider>
      </AuthProvider>
    </LojaProvider>
  </StrictMode>,
)
