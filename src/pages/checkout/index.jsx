import './style.css'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCarrinho } from '../../contexts/carrinho.js'
import { useAuth } from '../../contexts/auth.js'
import { api } from '../../lib/api.js'
import { formatarPreco } from '../../config.js'
import { mensagemWhatsAppPedido } from '../../lib/pedido.js'
import { useLoja, enderecoCompleto } from '../../contexts/loja.js'

const ENDERECO_VAZIO = { cep: '', rua: '', numero: '', complemento: '', bairro: '', cidade: '', uf: '' }

function mascaraTelefone(v) {
  const d = v.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`
}

function mascaraCep(v) {
  const d = v.replace(/\D/g, '').slice(0, 8)
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d
}

export default function Checkout() {
  const { itens, total, limpar, sincronizar, avisos, temIndisponivel, abrir } = useCarrinho()
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const loja = useLoja()

  // Campos não editados (undefined) usam os dados da conta, se o cliente estiver logado.
  const [editados, setDados] = useState({ observacao: '' })
  const dados = {
    nome: editados.nome ?? usuario?.name ?? '',
    telefone: editados.telefone ?? mascaraTelefone(usuario?.phone || ''),
    email: editados.email ?? usuario?.email ?? '',
    observacao: editados.observacao,
  }
  const [entrega, setEntrega] = useState('RETIRADA')
  const [endereco, setEndereco] = useState(ENDERECO_VAZIO)
  // Formas ativas nos Dados da loja; o Pix vem selecionado quando existe
  const recursos = loja.recursos || {}
  const [metodoEscolhido, setMetodo] = useState(null)
  const metodoBase = metodoEscolhido ?? (recursos.pix ? 'PIX' : 'WHATSAPP')
  const metodoCartao = recursos.cartao === 'INFINITEPAY' ? 'INFINITEPAY' : recursos.cartao === 'MERCADO_PAGO' ? 'MERCADO_PAGO' : null
  // A InfinitePay não aceita pedidos abaixo de R$ 1,00
  const cartaoAbaixoDoMinimo = metodoCartao === 'INFINITEPAY' && total < 1
  // Se o total ficou abaixo do mínimo depois de escolher cartão, volta para Pix (ou WhatsApp)
  const metodo = metodoBase === 'INFINITEPAY' && cartaoAbaixoDoMinimo ? (recursos.pix ? 'PIX' : 'WHATSAPP') : metodoBase
  const exigeEmail = metodo === 'MERCADO_PAGO' || (metodo === 'PIX' && recursos.pix === 'MERCADO_PAGO')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  // Depois de enviar, a sacola é esvaziada: não mostra "sacola vazia" no caminho para a confirmação.
  const [concluido, setConcluido] = useState(false)

  // Confere preço e estoque atuais ao abrir o checkout
  useEffect(() => { sincronizar() }, [sincronizar])

  useEffect(() => {
    document.title = 'Finalizar compra – Vitrine do Mar'
  }, [])

  const alterar = (campo) => (e) => setDados({ ...editados, [campo]: e.target.value })
  const alterarEnd = (campo) => (e) => setEndereco({ ...endereco, [campo]: e.target.value })

  // Completa o endereço pelo CEP (ViaCEP).
  async function buscarCep(valor) {
    const cep = valor.replace(/\D/g, '')
    if (cep.length !== 8) return
    try {
      const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`)
      const j = await r.json()
      if (j.erro) return
      setEndereco(e => ({
        ...e,
        rua: j.logradouro || e.rua,
        bairro: j.bairro || e.bairro,
        cidade: j.localidade || e.cidade,
        uf: j.uf || e.uf,
      }))
    } catch {
      /* sem problema: o cliente preenche à mão */
    }
  }

  async function finalizar(e) {
    e.preventDefault()
    setErro('')
    setEnviando(true)
    try {
      const { pedido, checkoutUrl } = await api('/pedidos', {
        method: 'POST',
        body: {
          ...dados,
          entrega,
          endereco: entrega === 'ENTREGA' ? endereco : undefined,
          metodo,
          itens: itens.map(i => ({ produtoId: i.id, size: i.size, quantidade: i.quantidade })),
        },
      })

      if ((metodo === 'MERCADO_PAGO' || metodo === 'INFINITEPAY') && checkoutUrl) {
        // A sacola só é limpa quando o pagamento for aprovado (página de retorno).
        window.location.href = checkoutUrl
        return
      }

      if (metodo === 'PIX') {
        setConcluido(true)
        navigate(`/pedido/${pedido.id}/pagamento?t=${pedido.acesso || ''}`, { replace: true, state: { pedido, mensagem: mensagemWhatsAppPedido(pedido) } })
        limpar()
        return
      }

      setConcluido(true)
      navigate('/pedido/confirmado', { replace: true, state: { pedido, mensagem: mensagemWhatsAppPedido(pedido) } })
      limpar()
    } catch (err) {
      setErro(err.message)
      setEnviando(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  if (concluido) return <main className="vm-pagina vm-vazio">Finalizando seu pedido…</main>

  if (itens.length === 0) {
    return (
      <main className="vm-pagina vm-vazio">
        <h1 className="vm-titulo">Sua sacola está vazia</h1>
        <p>Escolha seus produtos favoritos e volte aqui para finalizar.</p>
        <Link to="/" className="vm-btn">Ver produtos</Link>
      </main>
    )
  }

  return (
    <main className="vm-pagina">
      <h1 className="vm-titulo">Finalizar compra</h1>

      <form className="checkout" onSubmit={finalizar}>
        <div className="checkout-form">
          {erro && <div className="vm-erro" role="alert">{erro}</div>}

          {!usuario && (
            <p className="checkout-login">
              Já tem conta? <Link to="/login?voltar=/checkout">Entre</Link> para acompanhar seus pedidos.
              Você também pode comprar sem cadastro.
            </p>
          )}

          <section className="vm-cartao">
            <h2 className="vm-subtitulo">Seus dados</h2>
            <div className="vm-campo">
              <label htmlFor="ck-nome">Nome completo *</label>
              <input id="ck-nome" required value={dados.nome} onChange={alterar('nome')} autoComplete="name" />
            </div>
            <div className="vm-linha">
              <div className="vm-campo">
                <label htmlFor="ck-tel">WhatsApp / Telefone *</label>
                <input
                  id="ck-tel" type="tel" required inputMode="tel" placeholder="(99) 99999-9999"
                  value={dados.telefone}
                  onChange={e => setDados({ ...editados, telefone: mascaraTelefone(e.target.value) })}
                  autoComplete="tel"
                />
              </div>
              <div className="vm-campo">
                <label htmlFor="ck-email">E-mail {exigeEmail ? '*' : ''}</label>
                <input
                  id="ck-email" type="email" required={exigeEmail}
                  value={dados.email} onChange={alterar('email')} autoComplete="email"
                />
              </div>
            </div>
          </section>

          <section className="vm-cartao">
            <h2 className="vm-subtitulo">Entrega</h2>
            <div className="opcoes">
              <label className={`opcao ${entrega === 'RETIRADA' ? 'ativa' : ''}`}>
                <input type="radio" name="entrega" checked={entrega === 'RETIRADA'} onChange={() => setEntrega('RETIRADA')} />
                <span>
                  <strong>Retirar na loja</strong>
                  <small>{enderecoCompleto(loja)}{loja.horario ? ` · ${loja.horario}` : ''}</small>
                </span>
              </label>
              <label className={`opcao ${entrega === 'ENTREGA' ? 'ativa' : ''}`}>
                <input type="radio" name="entrega" checked={entrega === 'ENTREGA'} onChange={() => setEntrega('ENTREGA')} />
                <span>
                  <strong>Receber em casa</strong>
                  <small>O valor do frete é combinado com a loja pelo WhatsApp</small>
                </span>
              </label>
            </div>

            {entrega === 'ENTREGA' && (
              <div className="endereco">
                <div className="vm-linha">
                  <div className="vm-campo campo-cep">
                    <label htmlFor="ck-cep">CEP *</label>
                    <input
                      id="ck-cep" required inputMode="numeric" placeholder="00000-000"
                      value={endereco.cep}
                      onChange={e => { const v = mascaraCep(e.target.value); setEndereco({ ...endereco, cep: v }); buscarCep(v) }}
                      autoComplete="postal-code"
                    />
                  </div>
                  <div className="vm-campo">
                    <label htmlFor="ck-rua">Rua *</label>
                    <input id="ck-rua" required value={endereco.rua} onChange={alterarEnd('rua')} autoComplete="address-line1" />
                  </div>
                </div>
                <div className="vm-linha">
                  <div className="vm-campo campo-num">
                    <label htmlFor="ck-num">Número *</label>
                    <input id="ck-num" required value={endereco.numero} onChange={alterarEnd('numero')} />
                  </div>
                  <div className="vm-campo">
                    <label htmlFor="ck-comp">Complemento</label>
                    <input id="ck-comp" value={endereco.complemento} onChange={alterarEnd('complemento')} autoComplete="address-line2" />
                  </div>
                </div>
                <div className="vm-linha">
                  <div className="vm-campo">
                    <label htmlFor="ck-bairro">Bairro *</label>
                    <input id="ck-bairro" required value={endereco.bairro} onChange={alterarEnd('bairro')} />
                  </div>
                  <div className="vm-campo">
                    <label htmlFor="ck-cidade">Cidade *</label>
                    <input id="ck-cidade" required value={endereco.cidade} onChange={alterarEnd('cidade')} autoComplete="address-level2" />
                  </div>
                  <div className="vm-campo campo-uf">
                    <label htmlFor="ck-uf">UF *</label>
                    <input id="ck-uf" required maxLength={2} value={endereco.uf} onChange={e => setEndereco({ ...endereco, uf: e.target.value.toUpperCase() })} autoComplete="address-level1" />
                  </div>
                </div>
              </div>
            )}

            <div className="vm-campo">
              <label htmlFor="ck-obs">Observações</label>
              <textarea id="ck-obs" rows="2" maxLength={500} value={dados.observacao} onChange={alterar('observacao')} placeholder="Ex.: ponto de referência, horário para retirada..." />
            </div>
          </section>

          <section className="vm-cartao">
            <h2 className="vm-subtitulo">Pagamento</h2>
            <div className="opcoes">
              {recursos.pix && (
                <label className={`opcao ${metodo === 'PIX' ? 'ativa' : ''}`}>
                  <input type="radio" name="metodo" checked={metodo === 'PIX'} onChange={() => setMetodo('PIX')} />
                  <span>
                    <strong>Pix</strong>
                    <small>
                      {recursos.pix === 'MERCADO_PAGO'
                        ? 'QR Code na hora, com confirmação automática do pagamento.'
                        : 'QR Code e código copia e cola na hora. Depois é só enviar o comprovante pelo WhatsApp.'}
                    </small>
                  </span>
                </label>
              )}
              {metodoCartao && (
                <label className={`opcao ${metodo === metodoCartao ? 'ativa' : ''} ${cartaoAbaixoDoMinimo ? 'indisponivel' : ''}`}>
                  <input type="radio" name="metodo" checked={metodo === metodoCartao} onChange={() => setMetodo(metodoCartao)} disabled={cartaoAbaixoDoMinimo} />
                  <span>
                    <strong>Cartão de crédito</strong>
                    <small>
                      {cartaoAbaixoDoMinimo
                        ? 'Disponível para compras a partir de R$ 1,00.'
                        : metodoCartao === 'INFINITEPAY'
                        ? 'Pagamento seguro pela InfinitePay (você será levada à página de pagamento).'
                        : 'Pagamento seguro pelo Mercado Pago (também aceita Pix e boleto).'}
                    </small>
                  </span>
                </label>
              )}
              <label className={`opcao ${metodo === 'WHATSAPP' ? 'ativa' : ''}`}>
                <input type="radio" name="metodo" checked={metodo === 'WHATSAPP'} onChange={() => setMetodo('WHATSAPP')} />
                <span>
                  <strong>Combinar pelo WhatsApp</strong>
                  <small>Enviamos seu pedido para a loja e vocês combinam o pagamento (Pix, cartão ou dinheiro na retirada).</small>
                </span>
              </label>
            </div>
          </section>
        </div>

        <aside className="checkout-resumo vm-cartao">
          <h2 className="vm-subtitulo">Resumo</h2>
          <ul>
            {itens.map(i => (
              <li key={i.chave} className={i.indisponivel ? 'indisponivel' : ''}>
                <img src={i.image} alt="" />
                <div>
                  <span className="resumo-nome">{i.title}</span>
                  <small>{i.size ? `Tam. ${i.size} · ` : ''}{i.quantidade}x {formatarPreco(i.price)}</small>
                  {avisos[i.chave] && <small className={`aviso-item-sacola ${avisos[i.chave].tipo}`}>{avisos[i.chave].texto}</small>}
                </div>
                <strong>{formatarPreco(i.price * i.quantidade)}</strong>
              </li>
            ))}
          </ul>
          <div className="resumo-linha">
            <span>Frete</span>
            <span>{entrega === 'RETIRADA' ? 'Grátis (retirada)' : 'A combinar'}</span>
          </div>
          <div className="resumo-total">
            <span>Total</span>
            <strong>{formatarPreco(total)}</strong>
          </div>
          {temIndisponivel && (
            <p className="vm-erro" role="alert">Há produtos indisponíveis na sacola. <button type="button" className="link-acao" onClick={abrir}>Abra a sacola</button> e remova-os para continuar.</p>
          )}
          <button type="submit" className={`vm-btn vm-btn-bloco ${metodo === 'WHATSAPP' ? 'vm-btn-whats' : ''}`} disabled={enviando || temIndisponivel}>
            {enviando ? 'Enviando…' : { WHATSAPP: 'Enviar pedido', PIX: 'Gerar Pix' }[metodo] || 'Ir para o pagamento'}
          </button>
          <Link to="/" className="resumo-continuar">Continuar comprando</Link>
        </aside>
      </form>
    </main>
  )
}
