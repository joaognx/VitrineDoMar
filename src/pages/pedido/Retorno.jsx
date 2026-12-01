import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../../lib/api.js'
import { formatarPreco } from '../../config.js'
import { useLoja, linkWhatsAppLoja } from '../../contexts/loja.js'
import { useCarrinho } from '../../contexts/carrinho.js'
import { useAuth } from '../../contexts/auth.js'
import './style.css'

// Página para onde o Mercado Pago devolve o cliente após o pagamento.
export default function PedidoRetorno() {
  const [params] = useSearchParams()
  const { limpar } = useCarrinho()
  const { usuario } = useAuth()
  const loja = useLoja()
  const [pedido, setPedido] = useState(null)
  const [carregando, setCarregando] = useState(true)

  const paymentId = params.get('payment_id') || params.get('collection_id')
  const pedidoId = params.get('external_reference')
  const statusMP = params.get('status') || params.get('collection_status')
  // Quando o cliente volta sem pagar, o Mercado Pago manda payment_id=null.
  const pagamentoIniciado = Boolean(paymentId && paymentId !== 'null')

  useEffect(() => {
    document.title = 'Pagamento – Vitrine do Mar'
    const consulta = pagamentoIniciado
      ? api(`/pagamentos/confirmar?payment_id=${encodeURIComponent(paymentId)}`)
      : pedidoId ? api(`/pedidos/${encodeURIComponent(pedidoId)}/resumo`) : Promise.reject()

    consulta
      .then(setPedido)
      .catch(() => setPedido(null))
      .finally(() => setCarregando(false))
  }, [paymentId, pedidoId, pagamentoIniciado])

  const status = pedido?.status || (statusMP === 'approved' ? 'PAGO' : statusMP === 'rejected' ? 'CANCELADO' : 'AGUARDANDO_PAGAMENTO')

  useEffect(() => {
    if (!carregando && pagamentoIniciado && (status === 'PAGO' || status === 'AGUARDANDO_PAGAMENTO')) {
      limpar()
    }
  }, [carregando, pagamentoIniciado, status, limpar])

  if (carregando) {
    return <main className="vm-pagina vm-vazio">Confirmando seu pagamento...</main>
  }

  const codigo = pedido?.codigo

  if (status === 'PAGO') {
    return (
      <main className="vm-pagina vm-pagina-estreita pedido-final">
        <div className="pedido-icone">✓</div>
        <h1 className="vm-titulo">Pagamento aprovado!</h1>
        <p>
          Recebemos o pagamento {codigo && <>do pedido <strong>#{codigo}</strong></>}
          {pedido?.total ? <> no valor de <strong>{formatarPreco(pedido.total)}</strong></> : null}.
          Em breve entraremos em contato para combinar a entrega ou retirada.
        </p>
        <a
          className="vm-btn vm-btn-whats vm-btn-bloco"
          target="_blank" rel="noopener noreferrer"
          href={linkWhatsAppLoja(loja, `Olá! Acabei de pagar o pedido #${codigo || ''} pelo site.`)}
        >
          Falar com a loja no WhatsApp
        </a>
        <div className="pedido-links">
          {usuario && <Link to="/conta">Ver meus pedidos</Link>}
          <Link to="/">Voltar para a loja</Link>
        </div>
      </main>
    )
  }

  if (status === 'CANCELADO' || !pagamentoIniciado) {
    return (
      <main className="vm-pagina vm-pagina-estreita pedido-final">
        <div className="pedido-icone pedido-icone-erro">!</div>
        <h1 className="vm-titulo">Pagamento não concluído</h1>
        <p>O pagamento foi recusado ou cancelado. Seus produtos continuam na sacola.</p>
        <Link to="/checkout" className="vm-btn vm-btn-bloco">Tentar novamente</Link>
        <div className="pedido-links"><Link to="/">Voltar para a loja</Link></div>
      </main>
    )
  }

  return (
    <main className="vm-pagina vm-pagina-estreita pedido-final">
      <div className="pedido-icone pedido-icone-pendente">…</div>
      <h1 className="vm-titulo">Pagamento em processamento</h1>
      <p>
        {codigo && <>Seu pedido <strong>#{codigo}</strong> foi registrado. </>}
        Assim que o pagamento for confirmado (Pix e boleto podem levar alguns minutos), a loja vai separar seus produtos.
      </p>
      <div className="pedido-links">
        {usuario && <Link to="/conta">Acompanhar meus pedidos</Link>}
        <Link to="/">Voltar para a loja</Link>
      </div>
    </main>
  )
}
