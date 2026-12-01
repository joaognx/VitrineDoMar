import { useEffect, useState } from 'react'
import { API_URL } from '../config.js'
import { esgotado } from '../lib/estoque.js'
import CardProduto from './CardProduto.jsx'

// "Você também pode gostar": mesma categoria primeiro, depois as Novidades. Sem esgotados.
export default function Relacionados({ produto }) {
  const [lista, setLista] = useState([])

  useEffect(() => {
    let ativo = true
    const daCategoria = produto.category?.slug
      ? fetch(`${API_URL}/produtos?categoria=${encodeURIComponent(produto.category.slug)}`).then((r) => r.json()).catch(() => [])
      : Promise.resolve([])
    Promise.all([daCategoria, fetch(`${API_URL}/produtos/novidades`).then((r) => r.json()).catch(() => [])])
      .then(([mesma, novidades]) => {
        if (!ativo) return
        const vistos = new Set([produto.id])
        const escolhidos = []
        for (const p of [...(Array.isArray(mesma) ? mesma : []), ...(Array.isArray(novidades) ? novidades : [])]) {
          if (escolhidos.length >= 4) break
          if (vistos.has(p.id) || esgotado(p)) continue
          vistos.add(p.id)
          escolhidos.push(p)
        }
        setLista(escolhidos)
      })
    return () => { ativo = false }
  }, [produto.id, produto.category?.slug])

  if (lista.length === 0) return null
  return (
    <section className="relacionados" aria-labelledby="tit-relacionados">
      <h2 className="tit-nov" id="tit-relacionados">Você também pode gostar</h2>
      <div className="produtos">
        {lista.map((p) => <CardProduto key={p.id} produto={p} />)}
      </div>
    </section>
  )
}
