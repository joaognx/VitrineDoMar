import { ImageOff } from 'lucide-react'
import EnvioFotos from './EnvioFotos.jsx'

// Uma foto: prévia + Enviar/Trocar/Remover. O link fica escondido como opção avançada.
export default function CampoFoto({ id, rotulo, valor, aoMudar, obrigatorio = false, ajuda, proporcao = '4 / 3', ladoMaximo = 1600, largura = 220, transparente = false, fundoPrevia }) {
  return (
    <div className="vm-campo campo-foto">
      <span className="campo-foto-rotulo" id={`${id}-rotulo`}>
        {rotulo}{obrigatorio ? ' *' : <span className="opcional"> (opcional)</span>}
      </span>
      <div className="campo-foto-corpo">
        <div className={`campo-foto-previa ${transparente ? 'conter' : ''}`} style={{ aspectRatio: proporcao, width: largura, ...(fundoPrevia ? { background: fundoPrevia } : {}) }}>
          {valor ? <img src={valor} alt="" /> : <span className="campo-foto-vazio"><ImageOff size={22} aria-hidden="true" />Sem foto</span>}
        </div>
        <div className="campo-foto-acoes">
          <EnvioFotos multiplo={false} ladoMaximo={ladoMaximo} transparente={transparente} rotulo={valor ? 'Trocar foto' : 'Enviar foto'} aoEnviar={aoMudar} />
          {valor && <button type="button" className="link-acao perigo" onClick={() => aoMudar('')}>Remover foto</button>}
          {ajuda && <span className="vm-ajuda">{ajuda}</span>}
        </div>
      </div>
    </div>
  )
}
