import { useEffect, useMemo, useState } from 'react'
import { api, baixarArquivo } from '../../lib/api.js'
import { formatarPreco } from '../../config.js'
import { dataHora, rotuloTamanho } from './comum.js'

const ORIGENS = {
  ESTOQUE_INICIAL: 'Estoque inicial', COMPRA: 'Compra', VENDA_SITE: 'Venda no site', VENDA_LOJA: 'Venda na loja',
  CANCELAMENTO: 'Devolução', AJUSTE_MANUAL: 'Ajuste',
}

function Ajuste({ produto, aoSalvar, aoCancelar }) {
  const tamanhos = produto.sizes.length ? produto.sizes : ['']
  const atual = (s) => produto.estoque.find((e) => e.size === s)?.quantidade ?? 0
  const [qtd, setQtd] = useState(() => Object.fromEntries(tamanhos.map((s) => [s, produto.controlaEstoque ? String(atual(s)) : ''])))
  const [custo, setCusto] = useState(produto.custo != null ? String(produto.custo).replace('.', ',') : '')
  const [minimo, setMinimo] = useState(produto.estoqueMinimo != null ? String(produto.estoqueMinimo) : '')
  const [motivo, setMotivo] = useState('')
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  async function salvar(e, corpoExtra) {
    e?.preventDefault()
    setErro('')
    setSalvando(true)
    try {
      const corpo = corpoExtra || { quantidades: qtd, custo, estoqueMinimo: minimo, motivo }
      aoSalvar(await api(`/estoque/${produto.id}`, { method: 'PUT', body: corpo }))
    } catch (err) {
      setErro(err.message)
      setSalvando(false)
    }
  }

  return (
    <form className="estoque-ajuste" onSubmit={salvar}>
      {erro && <div className="vm-erro" role="alert">{erro}</div>}
      {!produto.controlaEstoque && (
        <p className="vm-ajuda">
          Este produto ainda não tem contagem de estoque, então aparece sempre disponível no site.
          Ao salvar as quantidades, o site passa a mostrar "Esgotado" quando acabar.
        </p>
      )}
      <fieldset className="estoque-qtds">
        <legend>Quantidade em estoque agora</legend>
        {tamanhos.map((s) => (
          <label key={s} className="estoque-qtd">
            <span>{rotuloTamanho(s)}</span>
            <input type="number" min="0" inputMode="numeric" value={qtd[s]} placeholder="0" onChange={(e) => setQtd({ ...qtd, [s]: e.target.value })} />
          </label>
        ))}
      </fieldset>
      <div className="vm-linha">
        <div className="vm-campo">
          <label htmlFor={`cu-${produto.id}`}>Custo por peça (R$)</label>
          <input id={`cu-${produto.id}`} inputMode="decimal" placeholder="Ex.: 45,00" value={custo} onChange={(e) => setCusto(e.target.value)} />
        </div>
        <div className="vm-campo">
          <label htmlFor={`mi-${produto.id}`}>Avisar quando chegar a</label>
          <input id={`mi-${produto.id}`} type="number" min="0" inputMode="numeric" placeholder="1" value={minimo} onChange={(e) => setMinimo(e.target.value)} />
        </div>
        <div className="vm-campo">
          <label htmlFor={`mo-${produto.id}`}>Motivo do ajuste</label>
          <input id={`mo-${produto.id}`} placeholder="Ex.: contagem, peça com defeito" value={motivo} onChange={(e) => setMotivo(e.target.value)} />
        </div>
      </div>
      <div className="admin-form-acoes">
        <button className="vm-btn vm-btn-peq" disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar'}</button>
        <button type="button" className="vm-btn vm-btn-sec vm-btn-peq" onClick={aoCancelar}>Cancelar</button>
        {produto.controlaEstoque && (
          <button
            type="button" className="link-acao estoque-parar"
            onClick={() => confirm('Parar de contar o estoque deste produto? Ele volta a aparecer sempre disponível no site.') && salvar(null, { controlar: false })}
          >
            Parar de contar o estoque
          </button>
        )}
      </div>
    </form>
  )
}

function Historico({ produtoId }) {
  const [movs, setMovs] = useState(null)
  const [erro, setErro] = useState('')
  useEffect(() => {
    api(`/estoque/movimentos${produtoId ? `?produtoId=${produtoId}` : '?limit=200'}`).then(setMovs).catch((e) => setErro(e.message))
  }, [produtoId])
  if (erro) return <div className="vm-erro">{erro}</div>
  if (!movs) return <p className="admin-carregando">Carregando…</p>
  if (movs.length === 0) return <p className="vm-ajuda">Nenhuma movimentação ainda.</p>
  return (
    <div className="tabela-rolagem">
      <table className="tabela-simples tabela-movs">
        <thead>
          <tr><th scope="col">Data</th>{!produtoId && <th scope="col">Produto</th>}<th scope="col">Tam.</th><th scope="col">Tipo</th><th scope="col">Qtd.</th><th scope="col">Saldo</th><th scope="col">Detalhe</th></tr>
        </thead>
        <tbody>
          {movs.map((m) => (
            <tr key={m.id}>
              <td>{dataHora(m.creationAt)}</td>
              {!produtoId && <td>{m.produtoTitulo}</td>}
              <td>{rotuloTamanho(m.size)}</td>
              <td>{ORIGENS[m.origem] || m.origem}</td>
              <td className={m.quantidade > 0 ? 'entrada' : 'saida'}>{m.quantidade > 0 ? `+${m.quantidade}` : `−${-m.quantidade}`}</td>
              <td>{m.saldoApos}</td>
              <td className="mov-detalhe">{[m.motivo, m.usuarioNome].filter(Boolean).join(' · ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const FILTROS = [
  { id: 'todos', nome: 'Todos' },
  { id: 'baixo', nome: 'Baixo / esgotado' },
  { id: 'sem', nome: 'Sem contagem' },
]

export default function AdminEstoque() {
  const [produtos, setProdutos] = useState(null)
  const [filtro, setFiltro] = useState('todos')
  const [busca, setBusca] = useState('')
  const [aberto, setAberto] = useState(null) // { id, modo: 'ajuste' | 'historico' }
  const [verHistorico, setVerHistorico] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => { api('/estoque').then(setProdutos).catch((e) => setErro(e.message)) }, [])

  const lista = useMemo(() => {
    const t = busca.trim().toLowerCase()
    return (produtos || []).filter((p) => {
      if (t && !p.title.toLowerCase().includes(t)) return false
      if (filtro === 'baixo') return p.controlaEstoque && p.baixos.length > 0
      if (filtro === 'sem') return !p.controlaEstoque
      return true
    })
  }, [produtos, filtro, busca])

  const totais = useMemo(() => {
    const c = (produtos || []).filter((p) => p.controlaEstoque)
    return {
      pecas: c.reduce((s, p) => s + p.total, 0),
      custo: c.reduce((s, p) => s + (p.valorCusto || 0), 0),
      venda: c.reduce((s, p) => s + p.valorVenda, 0),
    }
  }, [produtos])

  function salvo(atualizado) {
    setProdutos((l) => l.map((p) => (p.id === atualizado.id ? atualizado : p)))
    setAberto(null)
  }

  return (
    <section>
      {produtos && (
        <div className="kpis kpis-compactos">
          <div className="kpi"><span className="kpi-titulo">Peças em estoque</span><strong className="kpi-valor">{totais.pecas}</strong></div>
          <div className="kpi"><span className="kpi-titulo">Valor de custo</span><strong className="kpi-valor">{formatarPreco(totais.custo)}</strong></div>
          <div className="kpi"><span className="kpi-titulo">Valor de venda</span><strong className="kpi-valor">{formatarPreco(totais.venda)}</strong></div>
        </div>
      )}

      <div className="admin-barra">
        <input type="search" placeholder="Buscar produto…" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar produto" />
        <div className="filtro-chips" role="group" aria-label="Filtrar">
          {FILTROS.map((f) => (
            <button key={f.id} type="button" className={`chip ${filtro === f.id ? 'ativo' : ''}`} aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)}>{f.nome}</button>
          ))}
        </div>
        <div className="admin-barra-acoes">
          <button type="button" className="vm-btn vm-btn-sec vm-btn-peq" onClick={() => setVerHistorico((v) => !v)}>
            {verHistorico ? 'Ocultar histórico' : 'Histórico geral'}
          </button>
          <button type="button" className="vm-btn vm-btn-sec vm-btn-peq" onClick={() => baixarArquivo('/relatorios/estoque.csv', 'estoque.csv').catch((e) => alert(e.message))}>
            Exportar
          </button>
        </div>
      </div>

      {verHistorico && <div className="vm-cartao estoque-historico"><h3 className="cartao-titulo">Últimas movimentações</h3><Historico /></div>}

      {erro && <div className="vm-erro" role="alert">{erro}</div>}
      {!produtos && !erro && <p className="admin-carregando">Carregando…</p>}
      {produtos && lista.length === 0 && <p className="vm-vazio">Nenhum produto neste filtro.</p>}

      <div className="admin-lista">
        {lista.map((p) => (
          <div key={p.id} className="estoque-linha">
            <div className="admin-linha">
              <img src={p.image} alt="" />
              <div className="admin-linha-info">
                <strong>{p.title}{!p.ativo && <span className="admin-oculto"> · oculto</span>}</strong>
                <small>
                  {p.custo != null ? `Custo ${formatarPreco(p.custo)}` : 'Sem custo'} · Venda {formatarPreco(p.price)}
                  {p.controlaEstoque && ` · ${p.total} peça(s)`}
                </small>
                {p.controlaEstoque ? (
                  <div className="estoque-chips">
                    {(p.sizes.length ? p.sizes : ['']).map((s) => {
                      const q = p.estoque.find((e) => e.size === s)?.quantidade ?? 0
                      const estado = q <= 0 ? 'zero' : q <= p.minimo ? 'baixo' : 'ok'
                      return (
                        <span key={s} className={`selo-qtd ${estado}`}>
                          {rotuloTamanho(s)}: {q}{estado === 'zero' ? ' (esgotado)' : estado === 'baixo' ? ' (baixo)' : ''}
                        </span>
                      )
                    })}
                  </div>
                ) : (
                  <span className="selo-qtd neutro">Sem contagem de estoque</span>
                )}
              </div>
              <div className="admin-linha-acoes">
                <button className="vm-btn vm-btn-sec vm-btn-peq" onClick={() => setAberto(aberto?.id === p.id && aberto.modo === 'historico' ? null : { id: p.id, modo: 'historico' })}>Histórico</button>
                <button className="vm-btn vm-btn-peq" onClick={() => setAberto(aberto?.id === p.id && aberto.modo === 'ajuste' ? null : { id: p.id, modo: 'ajuste' })}>
                  {p.controlaEstoque ? 'Ajustar' : 'Definir estoque'}
                </button>
              </div>
            </div>
            {aberto?.id === p.id && aberto.modo === 'ajuste' && <Ajuste produto={p} aoSalvar={salvo} aoCancelar={() => setAberto(null)} />}
            {aberto?.id === p.id && aberto.modo === 'historico' && <div className="estoque-historico"><Historico produtoId={p.id} /></div>}
          </div>
        ))}
      </div>
    </section>
  )
}
