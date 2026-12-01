import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { useLoja } from '../contexts/loja.js'
import { blocos, preencherCampos, resolverLink, valoresDaLoja } from '../lib/texto.js'

// Negrito e links dentro de uma linha. Nada vira HTML: o texto é sempre exibido como texto.
function Linha({ texto, loja }) {
  const partes = texto.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).filter(Boolean)
  return partes.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(p)
    if (link) {
      const alvo = resolverLink(link[2], loja)
      if (!alvo) return <Fragment key={i}>{link[1]}</Fragment>
      if (alvo.interno) return <Link key={i} to={alvo.href}>{link[1]}</Link>
      return (
        <a key={i} href={alvo.href} {...(alvo.externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {link[1]}
        </a>
      )
    }
    return <Fragment key={i}>{p}</Fragment>
  })
}

function ComQuebras({ texto, loja }) {
  const linhas = texto.split('\n')
  return linhas.map((l, i) => (
    <Fragment key={i}>
      <Linha texto={l} loja={loja} />
      {i < linhas.length - 1 && <br />}
    </Fragment>
  ))
}

export default function TextoFormatado({ texto }) {
  const loja = useLoja()
  const preenchido = preencherCampos(texto, valoresDaLoja(loja))
  return blocos(preenchido).map((b, i) => {
    if (b.tipo === 'subtitulo') return <h2 key={i}><Linha texto={b.texto} loja={loja} /></h2>
    if (b.tipo === 'lista') return <ul key={i}>{b.itens.map((t, k) => <li key={k}><Linha texto={t} loja={loja} /></li>)}</ul>
    if (b.tipo === 'destaque') return <p key={i} className="destaque"><ComQuebras texto={b.texto} loja={loja} /></p>
    return <p key={i}><ComQuebras texto={b.texto} loja={loja} /></p>
  })
}
