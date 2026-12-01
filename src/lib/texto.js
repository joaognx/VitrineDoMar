import { enderecoCompleto } from '../contexts/loja.js'

// Campos automáticos que o admin pode usar nos textos
export const CAMPOS_TEXTO = [
  { chave: 'loja', descricao: 'Nome da loja' },
  { chave: 'identificacao', descricao: 'Razão social e CNPJ/CPF' },
  { chave: 'endereco', descricao: 'Endereço completo' },
  { chave: 'telefone', descricao: 'Telefone' },
  { chave: 'email', descricao: 'E-mail de contato' },
  { chave: 'instagram', descricao: '@ do Instagram' },
]

export function valoresDaLoja(loja) {
  const doc = loja.documento
    ? ` (${loja.documento.replace(/\D/g, '').length > 11 ? 'CNPJ' : 'CPF'} ${loja.documento})`
    : ''
  return {
    loja: loja.nome,
    identificacao: `${loja.razaoSocial || loja.nome}${doc}`,
    endereco: enderecoCompleto(loja),
    telefone: loja.telefone,
    email: loja.email,
    instagram: loja.instagram ? `@${loja.instagram}` : '',
  }
}

export function preencherCampos(texto, valores) {
  return String(texto).replace(/\{(\w+)\}/g, (inteiro, chave) => (chave in valores ? valores[chave] : inteiro))
}

// Só links seguros: páginas do site, https, e-mail, telefone ou o WhatsApp da loja
export function resolverLink(destino, loja) {
  const d = destino.trim()
  if (d === 'whatsapp') return { href: `https://wa.me/${loja.whatsapp}`, externo: true }
  if (d.startsWith('/') && !d.startsWith('//')) return { href: d, interno: true }
  if (/^https?:\/\//i.test(d)) return { href: d, externo: true }
  if (/^(mailto|tel):/i.test(d)) return { href: d }
  return null
}

// Divide o texto em blocos: subtítulo, lista, destaque ou parágrafo
export function blocos(texto) {
  return String(texto)
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b) => {
      if (b.startsWith('## ')) return { tipo: 'subtitulo', texto: b.slice(3).trim() }
      const linhas = b.split('\n')
      if (linhas.every((l) => /^\s*-\s+/.test(l))) return { tipo: 'lista', itens: linhas.map((l) => l.replace(/^\s*-\s+/, '')) }
      if (b.startsWith('> ')) return { tipo: 'destaque', texto: linhas.map((l) => l.replace(/^>\s?/, '')).join('\n') }
      return { tipo: 'paragrafo', texto: b }
    })
}
