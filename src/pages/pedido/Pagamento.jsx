import { useEffect, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../../lib/api.js'
import { formatarPreco } from '../../config.js'
import { useAuth } from '../../contexts/auth.js'
import { useLoja, linkWhatsAppLoja } from '../../contexts/loja.js'
import QrPix from '../../components/QrPix.jsx'
import NaoEncontrada from '../naoencontrada/index.jsx'
import './style.css'

// Página do Pix do pedido: QR Code, copia e cola e acompanhamento do pagamento.
// Funciona também ao recarregar ou abrir pelo link do e-mail.
export default function PedidoPagamento() {
  const { id } = useParams()
  // Código secreto do pedido (vem no link do e-mail e da tela de compra)
  const [params] = useSearchParams()
  const acesso = params.get('t') || ''
  const { state } = useLocation()
  const { usuario } = useAuth()
  const loja = useLoja()
  const [pg, setPg] = useState(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let ativo = true
    let timer
    let primeira = true
    const carregar = () => api(`/pedidos/${id}/pagamento${acesso ? `?t=${encodeURIComponent(acesso)}` : ''}`, { silencioso: !primeira })
      .then((d) => {
        if (!ativo) return
        primeira = false
        setPg(d)
        // Pix do Mercado Pago: confere o pagamento a cada 5s enquanto a página está aberta
        if (d.status === 'AGUARDANDO_PAGAMENTO' && d.provedor === 'MERCADO_PAGO') timer = setTimeout(carregar, 5000)
      })
      .catch((e) => ativo && setErro(e.status === 404 ? '404' : e.message))
    carregar()
    return () => { ativo = false; clearTimeout(timer) }
  }, [id, acesso])

  useEffect(() => { document.title = `Pagamento do pedido – ${loja.nome}` }, [loja.nome])

  if (erro === '404') return <NaoEncontrada />
  if (erro) return <main className="vm-pagina vm-vazio">{erro}</main>
  if (!pg) return <main className="vm-pagina vm-vazio">Carregando…</main>

  const links = (
    <div className="pedido-links">
      {usuario && <Link to="/conta">Ver meus pedidos</Link>}
      <Link to="/">Voltar para a loja</Link>
    </div>
  )

  if (pg.status === 'PAGO' || ['EM_PREPARO', 'ENVIADO', 'ENTREGUE'].includes(pg.status)) {
    return (
      <main className="vm-pagina vm-pagina-estreita pedido-final">
        <div className="pedido-icone">✓</div>
        <h1 className="vm-titulo">Pagamento confirmado!</h1>
        <p>Recebemos o Pix do pedido <strong>#{pg.codigo}</strong> ({formatarPreco(pg.total)}). Em breve falaremos com você sobre a {pg.entrega === 'ENTREGA' ? 'entrega' : 'retirada'}.</p>
        {links}
      </main>
    )
  }

  if (pg.status === 'CANCELADO') {
    return (
      <main className="vm-pagina vm-pagina-estreita pedido-final">
        <div className="pedido-icone pedido-icone-erro">!</div>
        <h1 className="vm-titulo">Pedido cancelado</h1>
        <p>O pedido #{pg.codigo} foi cancelado. Se você já pagou, fale com a gente pelo WhatsApp.</p>
        <a className="vm-btn vm-btn-whats vm-btn-bloco" target="_blank" rel="noopener noreferrer"
          href={linkWhatsAppLoja(loja, `Olá! Sobre o pedido #${pg.codigo}, que aparece como cancelado.`)}>
          Falar com a loja
        </a>
        {links}
      </main>
    )
  }

  if (!pg.pixCopiaECola) {
    return (
      <main className="vm-pagina vm-pagina-estreita pedido-final">
        <h1 className="vm-titulo">Pedido #{pg.codigo}</h1>
        <p>Este pedido não é pago por Pix.</p>
        {pg.checkoutUrl && <a className="vm-btn vm-btn-bloco" href={pg.checkoutUrl}>Ir para o pagamento</a>}
        {links}
      </main>
    )
  }

  const automatico = pg.provedor === 'MERCADO_PAGO'
  const resumoItens = pg.itens.map((i) => `${i.quantidade}x ${i.title}${i.size ? ` (${i.size})` : ''}`).join(', ')
  const mensagemComprovante = state?.mensagem
    ? `${state.mensagem}\n\nPaguei com Pix. Segue o comprovante:`
    : `Olá! Paguei com Pix o pedido #${pg.codigo} (${formatarPreco(pg.total)}): ${resumoItens}. Segue o comprovante:`

  return (
    <main className="vm-pagina vm-pagina-estreita pedido-final pagamento-pix">
      <h1 className="vm-titulo">Pague com Pix</h1>
      <p className="pix-valor">
        Pedido <strong>#{pg.codigo}</strong>
        <span>{formatarPreco(pg.total)}</span>
      </p>

      <QrPix codigo={pg.pixCopiaECola} />

      <ol className="pix-passos">
        <li>Abra o app do seu banco e escolha <strong>Pix</strong>.</li>
        <li>Escaneie o QR Code ou use <strong>Pix copia e cola</strong>.</li>
        <li>Confira o valor de <strong>{formatarPreco(pg.total)}</strong> e confirme.</li>
        {automatico
          ? <li>Pronto! Esta página se atualiza sozinha quando o pagamento for confirmado.</li>
          : <li>Envie o <strong>comprovante</strong> pelo WhatsApp para confirmarmos o pedido.</li>}
      </ol>

      {automatico ? (
        <p className="pix-aguardando" role="status">
          <span className="pix-ponto" aria-hidden="true" /> Aguardando o pagamento…
          {pg.pixExpiraEm && <small>O código vale até {new Date(pg.pixExpiraEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}.</small>}
        </p>
      ) : (
        <a className="vm-btn vm-btn-whats vm-btn-bloco" target="_blank" rel="noopener noreferrer" href={linkWhatsAppLoja(loja, mensagemComprovante)}>
          Enviar comprovante pelo WhatsApp
        </a>
      )}

      <details className="pix-itens">
        <summary>Ver itens do pedido</summary>
        <div className="vm-cartao pedido-resumo">
          {pg.itens.map((i, idx) => (
            <div key={idx} className="pedido-item">
              <span>{i.quantidade}x {i.title}{i.size ? ` (${i.size})` : ''}</span>
              <span>{formatarPreco(i.price * i.quantidade)}</span>
            </div>
          ))}
          <div className="pedido-item pedido-total"><span>Total</span><strong>{formatarPreco(pg.total)}</strong></div>
        </div>
      </details>
      {links}
    </main>
  )
}
