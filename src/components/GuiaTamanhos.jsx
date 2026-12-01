import { useEffect, useRef, useState } from 'react'
import { Ruler, X } from 'lucide-react'
import { api } from '../lib/api.js'
import TextoFormatado from './TextoFormatado.jsx'

// Botão "Guia de tamanhos" + janela. Só aparece depois que a loja salvar o guia (aba Textos).
export default function GuiaTamanhos() {
  const [guia, setGuia] = useState(null)
  const janela = useRef(null)

  useEffect(() => {
    api('/paginas/medidas').then((p) => p.personalizado && setGuia(p)).catch(() => {})
  }, [])

  if (!guia) return null
  return (
    <>
      <button type="button" className="link-guia" onClick={() => janela.current?.showModal()}>
        <Ruler size={16} aria-hidden="true" /> Guia de tamanhos
      </button>
      <dialog
        ref={janela}
        className="janela-guia"
        aria-labelledby="tit-guia"
        onClick={(e) => { if (e.target === janela.current) janela.current.close() }}
      >
        <div className="janela-guia-conteudo pagina-texto">
          <div className="janela-guia-topo">
            <h2 id="tit-guia">{guia.titulo}</h2>
            <button type="button" onClick={() => janela.current?.close()} aria-label="Fechar guia de tamanhos"><X size={22} aria-hidden="true" /></button>
          </div>
          <TextoFormatado texto={guia.conteudo} />
        </div>
      </dialog>
    </>
  )
}
