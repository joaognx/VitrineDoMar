import "./ListaProdutos.css"
import CardProduto from "./CardProduto.jsx"

export default function ListaProdutos({ produtos }) {
  if (produtos.length === 0) {
    return <p className="mensagem" role="status">Nenhum produto encontrado com esses filtros.</p>
  }

  return (
    <section className="produtos" aria-label="Produtos">
      {produtos.map(produto => (
        <CardProduto key={produto.id} produto={produto} />
      ))}
    </section>
  )
}
