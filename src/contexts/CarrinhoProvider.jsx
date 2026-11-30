import { useCallback, useEffect, useMemo, useState } from 'react'
import { CarrinhoContext, chaveItem } from './carrinho.js'

const STORAGE_KEY = 'carrinho'

function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(salvo)) return []
    // Normaliza itens salvos pela versão antiga do site (sem tamanho/chave).
    return salvo
      .filter((i) => i && i.id && i.quantidade > 0)
      .map((i) => ({ ...i, size: i.size || null, chave: chaveItem(i.id, i.size) }))
  } catch {
    return []
  }
}

export default function CarrinhoProvider({ children }) {
  const [itens, setItens] = useState(carregar)
  const [aberto, setAberto] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(itens))
    } catch {
      /* armazenamento indisponível: a sacola funciona só nesta aba */
    }
  }, [itens])

  // Mantém várias abas sincronizadas.
  useEffect(() => {
    const aoMudar = (e) => { if (e.key === STORAGE_KEY) setItens(carregar()) }
    window.addEventListener('storage', aoMudar)
    return () => window.removeEventListener('storage', aoMudar)
  }, [])

  const adicionar = useCallback((produto, size = null, quantidade = 1, abrir = true) => {
    const chave = chaveItem(produto.id, size)
    setItens((atual) => {
      const existente = atual.find((i) => i.chave === chave)
      if (existente) {
        return atual.map((i) => (i.chave === chave ? { ...i, quantidade: Math.min(99, i.quantidade + quantidade) } : i))
      }
      return [...atual, {
        chave,
        id: produto.id,
        title: produto.title,
        slug: produto.slug,
        categoriaSlug: produto.category?.slug,
        price: produto.price,
        image: produto.image,
        size,
        quantidade,
      }]
    })
    if (abrir) setAberto(true)
  }, [])

  const alterarQuantidade = useCallback((chave, delta) => {
    setItens((atual) => atual
      .map((i) => (i.chave === chave ? { ...i, quantidade: Math.min(99, i.quantidade + delta) } : i))
      .filter((i) => i.quantidade > 0))
  }, [])

  const remover = useCallback((chave) => setItens((atual) => atual.filter((i) => i.chave !== chave)), [])
  const limpar = useCallback(() => setItens([]), [])

  const valor = useMemo(() => ({
    itens,
    aberto,
    abrir: () => setAberto(true),
    fechar: () => setAberto(false),
    alternar: () => setAberto((v) => !v),
    adicionar,
    alterarQuantidade,
    remover,
    limpar,
    total: itens.reduce((s, i) => s + i.price * i.quantidade, 0),
    quantidadeTotal: itens.reduce((s, i) => s + i.quantidade, 0),
  }), [itens, aberto, adicionar, alterarQuantidade, remover, limpar])

  return <CarrinhoContext.Provider value={valor}>{children}</CarrinhoContext.Provider>
}
