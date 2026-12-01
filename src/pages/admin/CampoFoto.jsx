import { useState } from 'react'
import { ImageOff } from 'lucide-react'
import EnvioFotos from './EnvioFotos.jsx'

// Uma foto: prévia + Enviar/Trocar/Remover. O link fica escondido como opção avançada.
export default function CampoFoto({ id, rotulo, valor, aoMudar, obrigatorio = false, ajuda, proporcao = '4 / 3', ladoMaximo = 1600, largura = 220 }) {
  const [verLink, setVerLink] = useState(false)

  return (
    <div className="vm-campo campo-foto">
      <span className="campo-foto-rotulo" id={`${id}-rotulo`}>
        {rotulo}{obrigatorio ? ' *' : <span className="opcional"> (opcional)</span>}
      </span>
      <div className="campo-foto-corpo">
        <div className="campo-foto-previa" style={{ aspectRatio: proporcao, width: largura }}>
          {valor ? <img src={valor} alt="" /> : <span className="campo-foto-vazio"><ImageOff size={22} aria-hidden="true" />Sem foto</span>}
        </div>
        <div className="campo-foto-acoes">
          <EnvioFotos multiplo={false} ladoMaximo={ladoMaximo} rotulo={valor ? 'Trocar foto' : 'Enviar foto'} aoEnviar={aoMudar} />
          {valor && <button type="button" className="link-acao perigo" onClick={() => aoMudar('')}>Remover foto</button>}
          {ajuda && <span className="vm-ajuda">{ajuda}</span>}
          <button type="button" className="link-acao campo-foto-link" onClick={() => setVerLink((v) => !v)} aria-expanded={verLink}>
            {verLink ? 'Ocultar link' : 'Usar um link de imagem'}
          </button>
          {verLink && (
            <input id={id} aria-labelledby={`${id}-rotulo`} placeholder="https://..." value={valor} onChange={(e) => aoMudar(e.target.value.trim())} />
          )}
        </div>
      </div>
    </div>
  )
}
