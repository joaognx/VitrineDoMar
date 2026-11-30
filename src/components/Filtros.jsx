import './Filtros.css'
import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'

export default function Filtros({
  tamanhos = [],
  tamanho,
  setTamanho,
  minPreco,
  setMinPreco,
  maxPreco,
  setMaxPreco,
  ordem,
  setOrdem,
  total,
}) {
  // No celular os filtros ficam recolhidos atrás do botão "Filtrar".
  const [aberto, setAberto] = useState(false)
  const ativos = [tamanho, minPreco, maxPreco].filter(v => v !== '' && v != null).length

  function limpar() {
    setTamanho?.('')
    setMinPreco('')
    setMaxPreco('')
  }

  return (
    <div className="filtros">
      <div className="filtros-barra">
        <button
          type="button"
          className="filtros-toggle"
          aria-expanded={aberto}
          aria-controls="painel-filtros"
          onClick={() => setAberto(v => !v)}
        >
          <SlidersHorizontal size={18} aria-hidden="true" />
          Filtrar{ativos > 0 && <span className="filtros-contador">{ativos}</span>}
        </button>
        {total !== undefined && (
          <p className="filtros-total" role="status">
            {total === 1 ? '1 produto' : `${total} produtos`}
          </p>
        )}
      </div>

      <div id="painel-filtros" className={`controles ${aberto ? 'aberto' : ''}`}>
        {tamanhos.length > 0 && (
          <div className="filtro-grupo">
            <label htmlFor="f-tamanho">Tamanho</label>
            <select id="f-tamanho" value={tamanho} onChange={e => setTamanho(e.target.value)}>
              <option value="">Todos</option>
              {tamanhos.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        )}

        <fieldset className="filtro-grupo filtro-preco">
          <legend>Preço (R$)</legend>
          <div className="filtro-preco-campos">
            <input
              type="number"
              min="0"
              inputMode="decimal"
              value={minPreco}
              onChange={e => setMinPreco(e.target.value)}
              placeholder="Mín."
              aria-label="Preço mínimo"
            />
            <span aria-hidden="true">–</span>
            <input
              type="number"
              min="0"
              inputMode="decimal"
              value={maxPreco}
              onChange={e => setMaxPreco(e.target.value)}
              placeholder="Máx."
              aria-label="Preço máximo"
            />
          </div>
        </fieldset>

        {setOrdem && (
          <div className="filtro-grupo">
            <label htmlFor="f-ordem">Ordenar por</label>
            <select id="f-ordem" value={ordem} onChange={e => setOrdem(e.target.value)}>
              <option value="recentes">Mais recentes</option>
              <option value="menor">Menor preço</option>
              <option value="maior">Maior preço</option>
              <option value="nome">Nome (A–Z)</option>
            </select>
          </div>
        )}

        {ativos > 0 && (
          <button type="button" className="filtros-limpar" onClick={limpar}>Limpar filtros</button>
        )}
      </div>
    </div>
  );
}
