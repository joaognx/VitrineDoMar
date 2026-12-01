// Disponibilidade de um produto vinda da API (estoque não controlado = sempre disponível).
export function saldoTamanho(produto, size) {
  if (!produto?.controlaEstoque) return Infinity
  return produto.estoque.find((e) => e.size === (size || ''))?.quantidade ?? 0
}

export function esgotado(produto) {
  if (!produto?.controlaEstoque) return false
  const tamanhos = produto.sizes?.length ? produto.sizes : ['']
  return tamanhos.every((s) => saldoTamanho(produto, s) <= 0)
}
