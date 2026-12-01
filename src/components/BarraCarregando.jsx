import { useEffect, useState } from 'react'
import { ouvirCarregamento } from '../lib/carregando.js'
import './BarraCarregando.css'

// Barrinha no topo enquanto a loja busca informações (troca de página, abas do painel…)
export default function BarraCarregando() {
  const [ativo, setAtivo] = useState(false)

  useEffect(() => {
    let timer
    const desligar = ouvirCarregamento((n) => {
      clearTimeout(timer)
      // Espera um instante para não piscar em buscas muito rápidas
      if (n > 0) timer = setTimeout(() => setAtivo(true), 120)
      else setAtivo(false)
    })
    return () => { clearTimeout(timer); desligar() }
  }, [])

  return (
    <div className={`barra-carregando ${ativo ? 'ativa' : ''}`} role="progressbar" aria-hidden={!ativo} aria-label="Carregando">
      <span />
    </div>
  )
}
