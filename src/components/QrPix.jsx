import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { Copy, Check } from 'lucide-react'
import './QrPix.css'

// QR Code do Pix + "copia e cola" com botão de copiar
export default function QrPix({ codigo, tamanho = 260 }) {
  const [imagem, setImagem] = useState('')
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    let ativo = true
    QRCode.toDataURL(codigo, { width: tamanho * 2, margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0f2440', light: '#ffffff' } })
      .then((url) => ativo && setImagem(url))
      .catch(() => ativo && setImagem(''))
    return () => { ativo = false }
  }, [codigo, tamanho])

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo)
    } catch {
      // Navegadores antigos: seleciona o texto para copiar manualmente
      const campo = document.getElementById('pix-codigo')
      campo?.select()
      document.execCommand?.('copy')
    }
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2500)
  }

  return (
    <div className="qr-pix">
      <div className="qr-pix-imagem" style={{ width: tamanho, height: tamanho }}>
        {imagem ? <img src={imagem} alt="QR Code do Pix" width={tamanho} height={tamanho} /> : <span className="qr-pix-carregando" aria-hidden="true" />}
      </div>
      <label htmlFor="pix-codigo" className="qr-pix-rotulo">Pix copia e cola</label>
      <textarea id="pix-codigo" className="qr-pix-codigo" readOnly value={codigo} rows={3} onFocus={(e) => e.target.select()} />
      <button type="button" className={`vm-btn vm-btn-bloco ${copiado ? 'copiado' : ''}`} onClick={copiar}>
        {copiado ? <><Check size={18} aria-hidden="true" /> Código copiado!</> : <><Copy size={18} aria-hidden="true" /> Copiar código Pix</>}
      </button>
      <span className="sr-only" role="status">{copiado ? 'Código Pix copiado' : ''}</span>
    </div>
  )
}
