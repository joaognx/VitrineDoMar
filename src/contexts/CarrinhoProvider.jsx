import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { CarrinhoContext, chaveItem } from './carrinho.js'
import { api } from '../lib/api.js'
import { formatarPreco } from '../config.js'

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
  // Avisos por item (preço mudou, quantidade ajustada, esgotado) depois de conferir com a loja
  const [avisos, setAvisos] = useState({})
  // Sempre a lista mais recente: atualizada antes de qualquer efeito comum (como o da sacola)
  const itensRef = useRef(itens)
  useLayoutEffect(() => { itensRef.current = itens }, [itens])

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

  const remover = useCallback((chave) => {
    setItens((atual) => atual.filter((i) => i.chave !== chave))
    setAvisos((a) => { const n = { ...a }; delete n[chave]; return n })
  }, [])
  const limpar = useCallback(() => { setItens([]); setAvisos({}) }, [])

  // Confere preço e estoque atuais de tudo que está na sacola.
  // Só altera os itens que foram consultados: um produto que entrou na sacola
  // durante a consulta nunca é marcado como indisponível por engano.
  const sincronizar = useCallback(async () => {
    const ids = [...new Set(itensRef.current.map((i) => i.id))]
    if (!ids.length) return
    let dados
    try {
      dados = await api(`/produtos/disponibilidade?ids=${ids.join(',')}`, { silencioso: true })
    } catch {
      return // sem conexão: o servidor confere de novo ao finalizar
    }
    const consultados = new Set(ids)
    const porId = new Map(dados.map((p) => [p.id, p]))
    const novosAvisos = {}

    const conferir = (i) => {
      if (!consultados.has(i.id)) return i
      const p = porId.get(i.id)
      if (!p || !p.ativo || (p.sizes.length > 0 && !p.sizes.includes(i.size))) {
        novosAvisos[i.chave] = { tipo: 'erro', texto: 'Este produto não está mais disponível. Remova da sacola para continuar.' }
        return { ...i, indisponivel: true }
      }
      const item = { ...i, title: p.title, image: p.image, slug: p.slug, categoriaSlug: p.categoriaSlug, indisponivel: false }
      if (p.price !== i.price) {
        novosAvisos[i.chave] = { tipo: 'info', texto: `O preço mudou de ${formatarPreco(i.price)} para ${formatarPreco(p.price)}.` }
        item.price = p.price
      }
      if (p.controlaEstoque) {
        const saldo = p.estoque.find((e) => e.size === (i.size || ''))?.quantidade ?? 0
        if (saldo <= 0) {
          novosAvisos[i.chave] = { tipo: 'erro', texto: 'Esgotou. Remova da sacola para continuar.' }
          return { ...item, indisponivel: true }
        }
        if (i.quantidade > saldo) {
          novosAvisos[i.chave] = { tipo: 'info', texto: `Só ${saldo === 1 ? 'resta 1 unidade' : `restam ${saldo} unidades`}; ajustamos a quantidade.` }
          item.quantidade = saldo
        }
      }
      return item
    }

    // Aplica sobre a lista do momento (não sobre a de quando a consulta começou)
    setItens((atual) => atual.map(conferir))
    setAvisos((anteriores) => {
      const mantidos = Object.fromEntries(Object.entries(anteriores).filter(([chave]) => !itensRef.current.some((i) => i.chave === chave && consultados.has(i.id))))
      return { ...mantidos, ...novosAvisos }
    })
  }, [])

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
    sincronizar,
    avisos,
    temIndisponivel: itens.some((i) => i.indisponivel),
    total: itens.filter((i) => !i.indisponivel).reduce((s, i) => s + i.price * i.quantidade, 0),
    quantidadeTotal: itens.reduce((s, i) => s + i.quantidade, 0),
  }), [itens, aberto, adicionar, alterarQuantidade, remover, limpar, sincronizar, avisos])

  return <CarrinhoContext.Provider value={valor}>{children}</CarrinhoContext.Provider>
}
