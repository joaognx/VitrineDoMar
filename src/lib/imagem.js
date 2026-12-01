// Reduz a foto no próprio navegador antes de enviar: no máximo 1600px no lado maior,
// em WebP (ou JPEG se o navegador não gerar WebP). Uma foto de celular de 4 MB vira ~150–300 KB.
// `transparente`: mantém o fundo transparente (logos em PNG).
export async function reduzirImagem(arquivo, { ladoMaximo = 1600, qualidade = 0.82, transparente = false } = {}) {
  if (!arquivo.type.startsWith('image/')) throw new Error('Escolha um arquivo de imagem (JPG, PNG ou WebP).')

  const bitmap = await carregar(arquivo)
  const escala = Math.min(1, ladoMaximo / Math.max(bitmap.width, bitmap.height))
  const largura = Math.round(bitmap.width * escala)
  const altura = Math.round(bitmap.height * escala)

  const canvas = document.createElement('canvas')
  canvas.width = largura
  canvas.height = altura
  const ctx = canvas.getContext('2d')
  if (!transparente) {
    ctx.fillStyle = '#fff' // PNG transparente fica com fundo branco
    ctx.fillRect(0, 0, largura, altura)
  }
  ctx.drawImage(bitmap, 0, 0, largura, altura)
  bitmap.close?.()

  let blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', qualidade))
  if (!blob || blob.type !== 'image/webp') blob = await new Promise((r) => canvas.toBlob(r, transparente ? 'image/png' : 'image/jpeg', qualidade))
  if (!blob) throw new Error('Não foi possível processar essa imagem.')
  return blob
}

async function carregar(arquivo) {
  if ('createImageBitmap' in window) {
    try {
      // Respeita a rotação das fotos tiradas no celular
      return await createImageBitmap(arquivo, { imageOrientation: 'from-image' })
    } catch { /* cai para o método antigo */ }
  }
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => { resolve(img); URL.revokeObjectURL(img.src) }
    img.onerror = () => reject(new Error('Não foi possível abrir essa imagem.'))
    img.src = URL.createObjectURL(arquivo)
  })
}
