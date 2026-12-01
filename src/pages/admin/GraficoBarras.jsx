import { useEffect, useRef, useState } from 'react'
import { formatarPreco } from '../../config.js'

// Escala "redonda" para o eixo: 0, 100, 200… / 0, 500, 1.000…
function passoRedondo(maximo, divisoes = 4) {
  if (maximo <= 0) return 1
  const bruto = maximo / divisoes
  const potencia = 10 ** Math.floor(Math.log10(bruto))
  const n = bruto / potencia
  const base = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10
  return base * potencia
}

const valorEixo = (v) => (v >= 10000 ? `${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil` : v.toLocaleString('pt-BR'))
const diaRotulo = (iso) => { const [, m, d] = iso.split('-'); return `${d}/${m}` }

// Faturamento por dia: uma série, uma cor (azul da marca), dica ao passar o mouse e tabela equivalente.
export default function GraficoBarras({ serie, titulo = 'Faturamento por dia' }) {
  const [ativo, setAtivo] = useState(null)
  // Desenha na largura real do cartão, para o texto ficar sempre com 12px
  const area = useRef(null)
  const [L, setL] = useState(760)
  useEffect(() => {
    const el = area.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const obs = new ResizeObserver(([e]) => setL(Math.max(280, Math.round(e.contentRect.width))))
    obs.observe(el)
    return () => obs.disconnect()
  }, [])
  const A = L < 500 ? 200 : 240
  const M = { topo: 16, dir: 8, base: 28, esq: L < 500 ? 44 : 56 }
  const largura = L - M.esq - M.dir
  const altura = A - M.topo - M.base

  const maximo = Math.max(0, ...serie.map((s) => s.valor))
  const passo = passoRedondo(maximo)
  const topo = Math.max(passo, Math.ceil(maximo / passo) * passo)
  const ticks = []
  for (let v = 0; v <= topo + 1e-9; v += passo) ticks.push(v)

  const faixa = largura / Math.max(1, serie.length)
  const barra = Math.max(2, Math.min(24, faixa - 2))
  const y = (v) => M.topo + altura - (v / topo) * altura
  // Um rótulo de data a cada ~70px, contando a partir do último dia (que sempre aparece)
  const cadaN = Math.max(1, Math.ceil(serie.length / Math.max(2, Math.floor(largura / 70))))

  // Barra com topo arredondado (4px) e base reta
  const caminho = (x, v) => {
    const h = Math.max(0, (v / topo) * altura)
    if (h === 0) return ''
    const r = Math.min(4, h, barra / 2)
    const yTopo = y(v), yBase = M.topo + altura
    return `M${x},${yBase} V${yTopo + r} Q${x},${yTopo} ${x + r},${yTopo} H${x + barra - r} Q${x + barra},${yTopo} ${x + barra},${yTopo + r} V${yBase} Z`
  }

  const temVenda = serie.some((s) => s.valor > 0)
  const ponto = ativo !== null ? serie[ativo] : null

  return (
    <figure className="grafico" ref={area}>
      <figcaption className="grafico-titulo">{titulo}</figcaption>
      {!temVenda ? (
        <p className="grafico-vazio">Nenhuma venda confirmada neste período.</p>
      ) : (
        <div className="grafico-area" onMouseLeave={() => setAtivo(null)}>
          <svg viewBox={`0 0 ${L} ${A}`} role="img" aria-label={`${titulo}. Máximo de ${formatarPreco(maximo)} em um dia.`}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={M.esq} x2={L - M.dir} y1={y(t)} y2={y(t)} className="grafico-grade" />
                <text x={M.esq - 8} y={y(t)} className="grafico-eixo" textAnchor="end" dominantBaseline="middle">{valorEixo(t)}</text>
              </g>
            ))}
            {serie.map((s, i) => {
              const x = M.esq + i * faixa + (faixa - barra) / 2
              return (
                <g key={s.dia}>
                  <path d={caminho(x, s.valor)} className={`grafico-barra ${ativo === i ? 'ativa' : ''}`} />
                  {/* Área de toque maior que a barra */}
                  <rect
                    x={M.esq + i * faixa} y={M.topo} width={faixa} height={altura}
                    fill="transparent" onMouseEnter={() => setAtivo(i)} onClick={() => setAtivo(i)}
                  />
                  {(serie.length - 1 - i) % cadaN === 0 && (() => {
                    // Rótulos das pontas alinhados para dentro, para não serem cortados
                    const cx = M.esq + i * faixa + faixa / 2
                    const fim = cx + 18 > L - M.dir
                    const inicio = cx - 18 < M.esq
                    return (
                      <text x={fim ? L - M.dir : inicio ? M.esq : cx} y={A - 8} className="grafico-eixo" textAnchor={fim ? 'end' : inicio ? 'start' : 'middle'}>
                        {diaRotulo(s.dia)}
                      </text>
                    )
                  })()}
                </g>
              )
            })}
          </svg>
          {ponto && (
            <div
              className="grafico-dica"
              style={{ left: `${((M.esq + ativo * faixa + faixa / 2) / L) * 100}%`, top: `${(y(ponto.valor) / A) * 100}%` }}
              role="status"
            >
              <span>{new Date(`${ponto.dia}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })}</span>
              <strong>{formatarPreco(ponto.valor)}</strong>
            </div>
          )}
        </div>
      )}
      {temVenda && (
        <details className="grafico-tabela">
          <summary>Ver em tabela</summary>
          <table>
            <thead><tr><th scope="col">Dia</th><th scope="col">Faturamento</th></tr></thead>
            <tbody>
              {serie.filter((s) => s.valor > 0).map((s) => (
                <tr key={s.dia}><td>{diaRotulo(s.dia)}</td><td>{formatarPreco(s.valor)}</td></tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </figure>
  )
}
