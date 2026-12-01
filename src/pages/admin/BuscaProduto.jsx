import { useMemo, useState } from 'react'
import { formatarPreco } from '../../config.js'

// Campo de busca de produto com lista de resultados (para Vender e Compras)
export default function BuscaProduto({ produtos, aoEscolher, rotulo = 'Produto', id = 'busca-produto', mostrarEstoque = false }) {
  const [termo, setTermo] = useState('')
  const resultados = useMemo(() => {
    const t = termo.trim().toLowerCase()
    if (!t) return []
    return produtos.filter((p) => p.title.toLowerCase().includes(t) || p.category?.name?.toLowerCase().includes(t)).slice(0, 8)
  }, [termo, produtos])

  return (
    <div className="busca-produto">
      <div className="vm-campo">
        <label htmlFor={id}>{rotulo}</label>
        <input
          id={id}
          type="search"
          placeholder="Digite o nome do produto…"
          value={termo}
          onChange={(e) => setTermo(e.target.value)}
          autoComplete="off"
        />
      </div>
      {resultados.length > 0 && (
        <ul className="busca-produto-lista" role="listbox" aria-label="Produtos encontrados">
          {resultados.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                role="option"
                aria-selected="false"
                onClick={() => { aoEscolher(p); setTermo('') }}
              >
                <img src={p.image} alt="" />
                <span>
                  <strong>{p.title}</strong>
                  <small>
                    {formatarPreco(p.price)}
                    {mostrarEstoque && (p.controlaEstoque
                      ? ` · ${p.estoque.reduce((s, e) => s + e.quantidade, 0)} em estoque`
                      : ' · sem contagem de estoque')}
                    {p.ativo === false && ' · oculto no site'}
                  </small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {termo.trim() && resultados.length === 0 && <p className="vm-ajuda">Nenhum produto encontrado.</p>}
    </div>
  )
}
