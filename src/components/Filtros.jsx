import './Filtros.css'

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
}) {
  return (
    <div className='controles'>
      {tamanhos.length > 0 && (
        <div className='tamanhos'>
          <p>Tamanho</p>
          <select value={tamanho} onChange={e => setTamanho(e.target.value)} aria-label="Filtrar por tamanho">
            <option value="">Todos</option>
            {tamanhos.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      )}

      <div className='filtro-preco'>
        <p>Preço</p>
        <span>de</span>
        <input
          type="number"
          min="0"
          value={minPreco}
          onChange={e => setMinPreco(e.target.value)}
          placeholder="0"
          aria-label="Preço mínimo"
        />
        <span>até</span>
        <input
          type="number"
          min="0"
          value={maxPreco}
          onChange={e => setMaxPreco(e.target.value)}
          placeholder="999"
          aria-label="Preço máximo"
        />
      </div>

      {setOrdem && (
        <div className='tamanhos'>
          <p>Ordenar</p>
          <select value={ordem} onChange={e => setOrdem(e.target.value)} aria-label="Ordenar produtos">
            <option value="recentes">Mais recentes</option>
            <option value="menor">Menor preço</option>
            <option value="maior">Maior preço</option>
            <option value="nome">Nome (A–Z)</option>
          </select>
        </div>
      )}
    </div>
  );
}
