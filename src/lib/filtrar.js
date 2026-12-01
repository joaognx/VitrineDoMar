import { esgotado } from './estoque.js'

export function filtrarEOrdenar(produtos, { tamanho, minPreco, maxPreco, ordem }) {
  const lista = produtos.filter(p => {
    const tamanhoOk = !tamanho || p.sizes?.includes(tamanho)
    const minOk = minPreco === '' || p.price >= Number(minPreco)
    const maxOk = maxPreco === '' || p.price <= Number(maxPreco)
    return tamanhoOk && minOk && maxOk
  })
  if (ordem === 'menor') lista.sort((a, b) => a.price - b.price)
  else if (ordem === 'maior') lista.sort((a, b) => b.price - a.price)
  else if (ordem === 'nome') lista.sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'))
  // sort é estável: só leva os esgotados para o fim
  return lista.sort((a, b) => Number(esgotado(a)) - Number(esgotado(b)))
}

// Tamanhos presentes nos produtos, na ordem PP → GG, depois numéricos.
const ORDEM = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'U']
export function tamanhosDisponiveis(produtos) {
  const set = new Set(produtos.flatMap(p => p.sizes || []))
  return [...set].sort((a, b) => {
    const ia = ORDEM.indexOf(a), ib = ORDEM.indexOf(b)
    if (ia !== -1 || ib !== -1) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
    return Number(a) - Number(b)
  })
}
