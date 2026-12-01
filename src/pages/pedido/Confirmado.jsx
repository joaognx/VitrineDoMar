import { useEffect } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { formatarPreco } from '../../config.js'
import { useLoja, linkWhatsAppLoja } from '../../contexts/loja.js'
import { useAuth } from '../../contexts/auth.js'
import './style.css'

export default function PedidoConfirmado() {
  const { state } = useLocation()
  const { usuario } = useAuth()
  const loja = useLoja()

  useEffect(() => { document.title = 'Pedido recebido – Vitrine do Mar' }, [])

  if (!state?.pedido) return <Navigate to="/" replace />
  const { pedido, mensagem } = state

  return (
    <main className="vm-pagina vm-pagina-estreita pedido-final">
      <div className="pedido-icone">✓</div>
      <h1 className="vm-titulo">Pedido #{pedido.codigo} recebido!</h1>
      <p>
        Falta só um passo: envie o pedido para a loja pelo WhatsApp para combinar o
        pagamento e a {pedido.entrega === 'ENTREGA' ? 'entrega' : 'retirada'}.
      </p>

      <a href={linkWhatsAppLoja(loja, mensagem)} target="_blank" rel="noopener noreferrer" className="vm-btn vm-btn-whats vm-btn-bloco">
        Enviar pedido no WhatsApp
      </a>

      <div className="vm-cartao pedido-resumo">
        {pedido.itens.map((i, idx) => (
          <div key={idx} className="pedido-item">
            <span>{i.quantidade}x {i.title}{i.size ? ` (${i.size})` : ''}</span>
            <span>{formatarPreco(i.price * i.quantidade)}</span>
          </div>
        ))}
        <div className="pedido-item pedido-total">
          <span>Total</span>
          <strong>{formatarPreco(pedido.total)}</strong>
        </div>
      </div>

      <div className="pedido-links">
        {usuario && <Link to="/conta">Ver meus pedidos</Link>}
        <Link to="/">Voltar para a loja</Link>
      </div>
    </main>
  )
}
