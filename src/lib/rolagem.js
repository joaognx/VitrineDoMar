import { useEffect, useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

const chave = (k) => `rolagem:${k}`

// Só restaura se o "voltar" aconteceu dentro do site (não numa página aberta do zero)
let ultimaChave = null
let navegouNoSite = false
export function useMarcarNavegacao() {
  const { key } = useLocation()
  useEffect(() => {
    if (ultimaChave !== null && ultimaChave !== key) navegouNoSite = true
    ultimaChave = key
  }, [key])
}

// Para páginas que carregam a lista depois de abrir (categoria, busca):
// salva a posição no clique em um link (antes de trocar de página) e,
// ao voltar, restaura só quando os produtos já estão na tela.
export function useRestaurarRolagem(pronto) {
  const { key } = useLocation()
  const tipo = useNavigationType()

  useEffect(() => {
    const salvar = (e) => {
      if (!e.target.closest?.('a')) return
      try { sessionStorage.setItem(chave(key), String(window.scrollY)) } catch { /* sem armazenamento */ }
    }
    document.addEventListener('click', salvar, true)
    return () => document.removeEventListener('click', salvar, true)
  }, [key])

  useLayoutEffect(() => {
    if (!pronto || tipo !== 'POP' || !navegouNoSite) return
    let y = 0
    try { y = Number(sessionStorage.getItem(chave(key))) || 0 } catch { /* sem armazenamento */ }
    if (y > 0) window.scrollTo(0, y)
  }, [pronto, tipo, key])
}
