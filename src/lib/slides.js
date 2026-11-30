// Para onde um slide do carrossel leva ao ser clicado.
export function linkDoSlide(slide) {
  if (!slide?.alvo) return null
  if (slide.tipoLink === 'PRODUTO') return { href: `/produto/${slide.alvo}`, externo: false }
  if (slide.tipoLink === 'CATEGORIA') return { href: `/categoria/${slide.alvo}`, externo: false }
  if (slide.tipoLink === 'EXTERNO' && /^https?:\/\//i.test(slide.alvo)) return { href: slide.alvo, externo: true }
  return null
}
