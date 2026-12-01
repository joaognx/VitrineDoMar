import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { useLoja } from '../contexts/loja.js'
import TextoFormatado from './TextoFormatado.jsx'
import NaoEncontrada from '../pages/naoencontrada/index.jsx'
import './PaginaTexto.css'

// Página institucional com texto editável no painel (aba Textos)
export default function PaginaTexto({ slug }) {
  const loja = useLoja()
  const [pagina, setPagina] = useState(null)
  const [erro, setErro] = useState(false)

  useEffect(() => {
    let ativo = true
    api(`/paginas/${slug}`).then((p) => ativo && setPagina(p)).catch(() => ativo && setErro(true))
    return () => { ativo = false }
  }, [slug])

  useEffect(() => {
    if (pagina) document.title = `${pagina.titulo} – ${loja.nome}`
  }, [pagina, loja.nome])

  if (erro) {
    return (
      <main className="pagina-texto">
        <p>Não foi possível carregar esta página agora. Tente novamente em instantes.</p>
      </main>
    )
  }

  if (!pagina) {
    return (
      <main className="pagina-texto" aria-busy="true">
        <div className="pt-esqueleto titulo" />
        {[1, 2, 3, 4].map((i) => <div key={i} className="pt-esqueleto linha" />)}
      </main>
    )
  }

  if (pagina.somenteSeEditado && !pagina.personalizado) return <NaoEncontrada />

  return (
    <main className="pagina-texto">
      <h1>{pagina.titulo}</h1>
      <TextoFormatado texto={pagina.conteudo} />
    </main>
  )
}
