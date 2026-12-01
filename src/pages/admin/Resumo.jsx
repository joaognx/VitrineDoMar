import { useCallback, useEffect, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { api, baixarArquivo } from '../../lib/api.js'
import { formatarPreco, METODOS_PAGAMENTO } from '../../config.js'
import { hojeISO, rotuloTamanho } from './comum.js'
import GraficoBarras from './GraficoBarras.jsx'

function inicioDoMes() {
  return `${hojeISO().slice(0, 8)}01`
}

const PERIODOS = [
  { id: '7', nome: '7 dias', de: () => hojeISO(-6) },
  { id: '30', nome: '30 dias', de: () => hojeISO(-29) },
  { id: 'mes', nome: 'Este mês', de: inicioDoMes },
  { id: '90', nome: '90 dias', de: () => hojeISO(-89) },
]

function Numero({ titulo, valor, detalhe, destaque }) {
  return (
    <div className={`kpi ${destaque ? 'destaque' : ''}`}>
      <span className="kpi-titulo">{titulo}</span>
      <strong className="kpi-valor">{valor}</strong>
      {detalhe && <span className="kpi-detalhe">{detalhe}</span>}
    </div>
  )
}

export default function AdminResumo({ irPara }) {
  const [periodo, setPeriodo] = useState('30')
  const [de, setDe] = useState(hojeISO(-29))
  const [ate, setAte] = useState(hojeISO())
  const [dados, setDados] = useState(null)
  const [erro, setErro] = useState('')

  const carregar = useCallback(() => {
    api(`/relatorios/resumo?de=${de}&ate=${ate}`)
      .then((d) => { setDados(d); setErro('') })
      .catch((e) => setErro(e.message))
  }, [de, ate])

  useEffect(() => { carregar() }, [carregar])

  function escolher(p) {
    setPeriodo(p.id)
    setDe(p.de())
    setAte(hojeISO())
  }

  async function exportar(tipo) {
    try {
      await baixarArquivo(`/relatorios/${tipo}.csv?de=${de}&ate=${ate}`, `${tipo}.csv`)
    } catch (e) {
      alert(e.message)
    }
  }

  const v = dados?.vendas
  return (
    <section className="admin-resumo">
      <div className="periodo" role="group" aria-label="Período">
        {PERIODOS.map((p) => (
          <button key={p.id} type="button" className={`periodo-botao ${periodo === p.id ? 'ativo' : ''}`} aria-pressed={periodo === p.id} onClick={() => escolher(p)}>
            {p.nome}
          </button>
        ))}
        <div className="periodo-datas">
          <label className="sr-only" htmlFor="rs-de">De</label>
          <input id="rs-de" type="date" value={de} max={ate} onChange={(e) => { setDe(e.target.value); setPeriodo('') }} />
          <span aria-hidden="true">até</span>
          <label className="sr-only" htmlFor="rs-ate">Até</label>
          <input id="rs-ate" type="date" value={ate} min={de} onChange={(e) => { setAte(e.target.value); setPeriodo('') }} />
        </div>
      </div>

      {erro && <div className="vm-erro" role="alert">{erro}</div>}
      {!dados && !erro && <p className="admin-carregando">Carregando…</p>}

      {dados && (
        <>
          {(dados.alertas.pedidosParados > 0 || dados.estoque.baixo.length > 0) && (
            <div className="alertas">
              {dados.alertas.pedidosParados > 0 && (
                <button type="button" className="alerta-item" onClick={() => irPara('pedidos')}>
                  <AlertTriangle size={18} aria-hidden="true" />
                  <span><strong>Atenção:</strong> {dados.alertas.pedidosParados} pedido(s) aguardando pagamento há mais de 2 dias.</span>
                </button>
              )}
              {dados.estoque.baixo.length > 0 && (
                <button type="button" className="alerta-item" onClick={() => irPara('estoque')}>
                  <AlertTriangle size={18} aria-hidden="true" />
                  <span><strong>Atenção:</strong> {dados.estoque.baixo.length} item(ns) com estoque baixo ou esgotado.</span>
                </button>
              )}
            </div>
          )}

          <div className="kpis">
            <Numero destaque titulo="Faturamento" valor={formatarPreco(v.faturamento)} detalhe={`${v.pedidos} venda(s) confirmada(s)`} />
            <Numero titulo="Lucro bruto" valor={formatarPreco(v.lucroBruto)}
              detalhe={v.itensSemCusto > 0 ? `${v.itensSemCusto} peça(s) sem custo cadastrado` : `Custo das peças: ${formatarPreco(v.custoVendido)}`} />
            <Numero titulo="Ticket médio" valor={formatarPreco(v.ticketMedio)} detalhe={`${v.pecas} peça(s) vendida(s)`} />
            <Numero titulo="Aguardando pagamento" valor={formatarPreco(v.pendentes.valor)} detalhe={`${v.pendentes.pedidos} pedido(s) · ${v.cancelados} cancelado(s)`} />
          </div>

          <div className="painel-grade">
            <div className="vm-cartao">
              <GraficoBarras serie={dados.serie} />
            </div>

            <div className="vm-cartao">
              <h3 className="cartao-titulo">Onde vendeu</h3>
              <dl className="lista-valores">
                <div><dt>Site</dt><dd>{formatarPreco(v.porOrigem.SITE.valor)} <small>({v.porOrigem.SITE.pedidos})</small></dd></div>
                <div><dt>Loja física</dt><dd>{formatarPreco(v.porOrigem.LOJA.valor)} <small>({v.porOrigem.LOJA.pedidos})</small></dd></div>
              </dl>
              <h3 className="cartao-titulo">Formas de pagamento</h3>
              {Object.keys(v.porMetodo).length === 0 ? <p className="vm-ajuda">Sem vendas no período.</p> : (
                <dl className="lista-valores">
                  {Object.entries(v.porMetodo).sort((a, b) => b[1] - a[1]).map(([m, valor]) => (
                    <div key={m}><dt>{METODOS_PAGAMENTO[m] || m}</dt><dd>{formatarPreco(valor)}</dd></div>
                  ))}
                </dl>
              )}
            </div>
          </div>

          <div className="painel-grade">
            <div className="vm-cartao">
              <h3 className="cartao-titulo">Mais vendidos</h3>
              {dados.maisVendidos.length === 0 ? <p className="vm-ajuda">Sem vendas no período.</p> : (
                <table className="tabela-simples">
                  <thead><tr><th scope="col">Produto</th><th scope="col">Peças</th><th scope="col">Valor</th></tr></thead>
                  <tbody>
                    {dados.maisVendidos.map((p) => (
                      <tr key={p.produtoId}><td>{p.title}</td><td>{p.quantidade}</td><td>{formatarPreco(p.valor)}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="vm-cartao">
              <h3 className="cartao-titulo">Entrou e saiu</h3>
              <dl className="lista-valores">
                <div><dt>Peças que entraram</dt><dd>+{dados.pecas.entraram}</dd></div>
                <div><dt>Peças que saíram</dt><dd>−{dados.pecas.sairam}</dd></div>
                <div><dt>Devolvidas por cancelamento</dt><dd>{dados.pecas.devolvidas}</dd></div>
                <div><dt>Gasto com compras</dt><dd>{formatarPreco(dados.compras.total)} <small>({dados.compras.quantidade})</small></dd></div>
              </dl>
              <h3 className="cartao-titulo">Estoque hoje</h3>
              <dl className="lista-valores">
                <div><dt>Peças em estoque</dt><dd>{dados.estoque.pecas}</dd></div>
                <div><dt>Valor de custo</dt><dd>{formatarPreco(dados.estoque.valorCusto)}</dd></div>
                <div><dt>Valor de venda</dt><dd>{formatarPreco(dados.estoque.valorVenda)}</dd></div>
              </dl>
              {(dados.estoque.semCusto > 0 || dados.estoque.produtosSemControle > 0) && (
                <p className="vm-ajuda">
                  {dados.estoque.produtosSemControle > 0 && `${dados.estoque.produtosSemControle} produto(s) ainda sem controle de estoque. `}
                  {dados.estoque.semCusto > 0 && `${dados.estoque.semCusto} produto(s) sem custo cadastrado.`}
                </p>
              )}
            </div>
          </div>

          {dados.estoque.baixo.length > 0 && (
            <div className="vm-cartao">
              <h3 className="cartao-titulo">Estoque baixo</h3>
              <ul className="lista-baixo">
                {dados.estoque.baixo.slice(0, 12).map((b) => (
                  <li key={`${b.produtoId}-${b.size}`}>
                    <span>{b.title} <small>({rotuloTamanho(b.size)})</small></span>
                    <span className={`selo-qtd ${b.quantidade <= 0 ? 'zero' : 'baixo'}`}>
                      {b.quantidade <= 0 ? 'Esgotado' : `${b.quantidade} un.`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="exportar">
            <span>Exportar para Excel (período selecionado):</span>
            <button type="button" className="vm-btn vm-btn-sec vm-btn-peq" onClick={() => exportar('vendas')}>Vendas</button>
            <button type="button" className="vm-btn vm-btn-sec vm-btn-peq" onClick={() => exportar('movimentos')}>Entradas e saídas</button>
            <button type="button" className="vm-btn vm-btn-sec vm-btn-peq" onClick={() => exportar('estoque')}>Estoque atual</button>
          </div>
        </>
      )}
    </section>
  )
}
