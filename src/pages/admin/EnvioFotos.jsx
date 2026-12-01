import { useRef, useState } from 'react'
import { ImagePlus } from 'lucide-react'
import { enviarImagem } from '../../lib/api.js'
import { reduzirImagem } from '../../lib/imagem.js'

// Escolher fotos do computador/celular ou arrastar. As fotos são reduzidas antes de subir.
export default function EnvioFotos({ aoEnviar, multiplo = true, ladoMaximo = 1600, rotulo, compacto = false, transparente = false }) {
  const entrada = useRef(null)
  const [enviando, setEnviando] = useState(0)
  const [erro, setErro] = useState('')
  const [arrastando, setArrastando] = useState(false)

  async function processar(arquivos) {
    setErro('')
    let lista = [...arquivos].filter((a) => a.type.startsWith('image/'))
    if (!lista.length) return setErro('Escolha arquivos de imagem (JPG, PNG ou WebP).')
    if (!multiplo) lista = lista.slice(0, 1)
    setEnviando(lista.length)
    for (const arquivo of lista) {
      try {
        aoEnviar(await enviarImagem(await reduzirImagem(arquivo, { ladoMaximo, transparente })))
      } catch (e) {
        setErro(`${arquivo.name}: ${e.message}`)
      }
      setEnviando((n) => n - 1)
    }
  }

  const texto = enviando > 0
    ? `Enviando${multiplo && enviando > 1 ? ` ${enviando} fotos` : ''}…`
    : rotulo || (multiplo ? 'Enviar fotos' : 'Enviar foto')

  return (
    <div
      className={`envio-fotos ${arrastando ? 'arrastando' : ''} ${compacto ? 'compacto' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setArrastando(true) }}
      onDragLeave={() => setArrastando(false)}
      onDrop={(e) => { e.preventDefault(); setArrastando(false); processar(e.dataTransfer.files) }}
    >
      <input ref={entrada} type="file" accept="image/*" multiple={multiplo} hidden onChange={(e) => { processar(e.target.files); e.target.value = '' }} />
      <button type="button" className="vm-btn vm-btn-sec vm-btn-peq" onClick={() => entrada.current?.click()} disabled={enviando > 0}>
        <ImagePlus size={18} aria-hidden="true" />
        {texto}
      </button>
      {!compacto && <span className="vm-ajuda">ou arraste {multiplo ? 'as fotos' : 'a foto'} para cá</span>}
      {erro && <span className="envio-erro" role="alert">{erro}</span>}
    </div>
  )
}
