import { useEffect, useMemo, useState } from 'react'
import { LojaContext, LOJA_PADRAO } from './loja.js'
import { api } from '../lib/api.js'
import { aplicarTema } from '../lib/tema.js'

export default function LojaProvider({ children }) {
  const [config, setConfig] = useState(LOJA_PADRAO)

  useEffect(() => {
    const carregar = () => api('/config')
      .then((c) => { setConfig({ ...LOJA_PADRAO, ...c }); aplicarTema(c) })
      .catch(() => {})
    carregar()
    // O painel avisa quando as configurações mudam
    window.addEventListener('loja-atualizada', carregar)
    return () => window.removeEventListener('loja-atualizada', carregar)
  }, [])

  const valor = useMemo(() => config, [config])
  return <LojaContext.Provider value={valor}>{children}</LojaContext.Provider>
}
