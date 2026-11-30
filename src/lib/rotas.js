export function rotaProduto(produto) {
  return produto.category?.slug
    ? `/categoria/${produto.category.slug}/${produto.slug}`
    : `/produto/${produto.slug}`
}
