import { useEffect, useState } from 'react'
import { api } from '../../lib/api.js'
import { formatarPreco, METODOS_PAGAMENTO } from '../../config.js'
import { rotuloTamanho } from './comum.js'
import BuscaProduto from './BuscaProduto.jsx'
import QrPix from '../../components/QrPix.jsx'

const METODOS = ['PIX', 'DINHEIRO', 'CARTAO_DEBITO', 'CARTAO_CREDITO']
const saldoDe = (p, size) => (p.controlaEstoque ? p.estoque.find((e) => e.size === (size || ''))?.quantidade ?? 0 : Infinity)
const numero = (v) => Number(String(v ?? '').replace(',', '.')) || 0

// Venda feita no balcão da loja física: dá baixa no estoque e entra no relatório.
export default function AdminVender() {
  const [produtos, setProdutos] = useState([])
  const [itens, setItens] = useState([])
  const [escolhendo, setEscolhendo] = useState(null) // produto aguardando tamanho
  const [metodo, setMetodo] = useState('PIX')
  const [desconto, setDesconto] = useState('')
  const [cliente, setCliente] = useState({ nome: '', telefone: '' })
  const [observacao, setObservacao] = useState('')
  const [erro, setErro] = useState('')
  const [ok, setOk] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [pix, setPix] = useState(null) // { valor, codigo }

  const recarregar = () => api('/produtos/admin/todos').then(setProdutos).catch((e) => setErro(e.message))
  useEffect(() => { recarregar() }, [])

  function adicionar(produto, size = '') {
    setOk(null)
    setErro('')
    const chave = `${produto.id}|${size}`
    const jaTem = itens.filter((i) => i.chave === chave).reduce((s, i) => s + i.quantidade, 0)
    if (jaTem + 1 > saldoDe(produto, size)) {
      setErro(`${produto.title}${size ? ` (${size})` : ''} não tem mais unidades em estoque.`)
      return
    }
    setItens((lista) => lista.some((i) => i.chave === chave)
      ? lista.map((i) => (i.chave === chave ? { ...i, quantidade: i.quantidade + 1 } : i))
      : [...lista, { chave, produto, size, quantidade: 1, preco: produto.price.toFixed(2).replace('.', ',') }])
    setEscolhendo(null)
  }

  function escolherProduto(p) {
    if (p.sizes?.length) setEscolhendo(p)
    else adicionar(p, '')
  }

  const mudar = (chave, campo, valor) => setItens((l) => l.map((i) => (i.chave === chave ? { ...i, [campo]: valor } : i)))
  const remover = (chave) => setItens((l) => l.filter((i) => i.chave !== chave))

  const subtotal = itens.reduce((s, i) => s + numero(i.preco) * i.quantidade, 0)
  const total = Math.max(0, subtotal - numero(desconto))

  // QR Code do Pix da loja com o valor exato da venda, para o cliente escanear
  async function mostrarPix() {
    setErro('')
    try {
      const r = await api(`/config/pix?valor=${total.toFixed(2)}&txid=BALCAO`)
      setPix({ valor: total, codigo: r.copiaECola })
    } catch (e) {
      setErro(e.message)
    }
  }

  async function finalizar() {
    setErro('')
    setEnviando(true)
    try {
      const venda = await api('/pedidos/balcao', {
        method: 'POST',
        body: {
          metodo, desconto, observacao, nome: cliente.nome, telefone: cliente.telefone,
          itens: itens.map((i) => ({ produtoId: i.produto.id, size: i.size, quantidade: i.quantidade, preco: i.preco })),
        },
      })
      setOk(venda)
      setItens([])
      setDesconto('')
      setCliente({ nome: '', telefone: '' })
      setObservacao('')
      recarregar()
    } catch (e) {
      setErro(e.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="admin-vender">
      {ok && (
        <div className="vm-ok" role="status">
          Venda #{ok.codigo} registrada: {formatarPreco(ok.total)} em {METODOS_PAGAMENTO[ok.metodo]}. O estoque já foi atualizado.
        </div>
      )}
      {erro && <div className="vm-erro" role="alert">{erro}</div>}

      <div className="vender-grade">
        <div className="vm-cartao">
          <h2 className="vm-subtitulo">Adicionar produtos</h2>
          <BuscaProduto produtos={produtos} aoEscolher={escolherProduto} id="vd-busca" mostrarEstoque />

          {escolhendo && (
            <div className="vender-tamanhos">
              <p><strong>{escolhendo.title}</strong>: escolha o tamanho</p>
              <div className="vm-tamanhos">
                {escolhendo.sizes.map((s) => {
                  const saldo = saldoDe(escolhendo, s)
                  return (
                    <button key={s} type="button" className="vm-tamanho tamanho-com-saldo" disabled={saldo <= 0} onClick={() => adicionar(escolhendo, s)}>
                      {s}
                      <small>{Number.isFinite(saldo) ? `${saldo} un.` : '—'}</small>
                    </button>
                  )
                })}
              </div>
              <button type="button" className="link-acao" onClick={() => setEscolhendo(null)}>Cancelar</button>
            </div>
          )}

          {itens.length === 0 ? (
            <p className="vm-vazio">Nenhum produto adicionado.</p>
          ) : (
            <ul className="vender-itens">
              {itens.map((i) => (
                <li key={i.chave}>
                  <img src={i.produto.image} alt="" />
                  <div className="vender-item-info">
                    <strong>{i.produto.title}</strong>
                    <small>Tamanho: {rotuloTamanho(i.size)}</small>
                  </div>
                  <div className="quantidade" aria-label="Quantidade">
                    <button type="button" aria-label="Diminuir" onClick={() => (i.quantidade > 1 ? mudar(i.chave, 'quantidade', i.quantidade - 1) : remover(i.chave))}>−</button>
                    <span>{i.quantidade}</span>
                    <button type="button" aria-label="Aumentar" onClick={() => adicionar(i.produto, i.size)}>+</button>
                  </div>
                  <label className="vender-preco">
                    <span className="sr-only">Preço unitário de {i.produto.title}</span>
                    <span aria-hidden="true">R$</span>
                    <input inputMode="decimal" value={i.preco} onChange={(e) => mudar(i.chave, 'preco', e.target.value)} />
                  </label>
                  <button type="button" className="remover" onClick={() => remover(i.chave)} aria-label={`Remover ${i.produto.title}`}>Remover</button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="vm-cartao vender-resumo">
          <h2 className="vm-subtitulo">Pagamento</h2>
          <div className="opcoes-metodo" role="radiogroup" aria-label="Forma de pagamento">
            {METODOS.map((m) => (
              <button key={m} type="button" role="radio" aria-checked={metodo === m} className={`metodo ${metodo === m ? 'ativo' : ''}`} onClick={() => setMetodo(m)}>
                {METODOS_PAGAMENTO[m]}
              </button>
            ))}
          </div>

          <div className="vm-campo">
            <label htmlFor="vd-desc">Desconto (R$)</label>
            <input id="vd-desc" inputMode="decimal" placeholder="0,00" value={desconto} onChange={(e) => setDesconto(e.target.value)} />
          </div>
          <details className="vender-cliente">
            <summary>Dados do cliente (opcional)</summary>
            <div className="vm-campo">
              <label htmlFor="vd-nome">Nome</label>
              <input id="vd-nome" value={cliente.nome} onChange={(e) => setCliente({ ...cliente, nome: e.target.value })} />
            </div>
            <div className="vm-campo">
              <label htmlFor="vd-tel">Telefone</label>
              <input id="vd-tel" type="tel" value={cliente.telefone} onChange={(e) => setCliente({ ...cliente, telefone: e.target.value })} />
            </div>
            <div className="vm-campo">
              <label htmlFor="vd-obs">Observação</label>
              <input id="vd-obs" value={observacao} onChange={(e) => setObservacao(e.target.value)} />
            </div>
          </details>

          <dl className="lista-valores">
            <div><dt>Subtotal</dt><dd>{formatarPreco(subtotal)}</dd></div>
            {numero(desconto) > 0 && <div><dt>Desconto</dt><dd>−{formatarPreco(Math.min(numero(desconto), subtotal))}</dd></div>}
            <div className="total"><dt>Total</dt><dd>{formatarPreco(total)}</dd></div>
          </dl>
          {metodo === 'PIX' && total > 0 && (
            pix && Math.abs(pix.valor - total) < 0.005 ? (
              <div className="balcao-pix">
                <p className="vm-ajuda">Peça para o cliente escanear. Confira o Pix no app do banco antes de registrar a venda.</p>
                <QrPix codigo={pix.codigo} tamanho={200} />
              </div>
            ) : (
              <button type="button" className="vm-btn vm-btn-sec vm-btn-bloco balcao-pix-botao" onClick={mostrarPix}>
                Mostrar QR Code Pix de {formatarPreco(total)}
              </button>
            )
          )}
          <button type="button" className="vm-btn vm-btn-bloco" disabled={itens.length === 0 || enviando} onClick={() => { setPix(null); finalizar() }}>
            {enviando ? 'Registrando…' : 'Registrar venda'}
          </button>
        </aside>
      </div>
    </section>
  )
}
