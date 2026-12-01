// Cores e logo da loja, escolhidos no painel (Aparência).
// Com as cores originais nada muda: o site usa os valores definidos no CSS.
// Com outra cor, os tons derivados (mais escuro, fundos claros, bordas) são recalculados
// mantendo a mesma relação que o azul original tem com eles.

export const COR_PRINCIPAL_PADRAO = '#1a365d'
export const COR_DESTAQUE_PADRAO = '#f4e4b7'
export const LOGO_PADRAO = '/logospng.png'
const ICONE_PADRAO = '/logoazul.jpeg'
const CHAVE = 'vdm_tema'

export const corValida = (c) => /^#[0-9a-f]{6}$/i.test(String(c || ''))

// ---- Conversões ----
function hexParaHsl(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l * 100]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  return [h * 60, s * 100, l * 100]
}

function hslParaHex(h, s, l) {
  h = ((h % 360) + 360) % 360
  s = Math.max(0, Math.min(100, s)) / 100
  l = Math.max(0, Math.min(100, l)) / 100
  const k = (n) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
  return '#' + [f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('')
}

// ---- Legibilidade (mesma regra do servidor) ----
function luminancia(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contraste(a, b) {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}

export function problemaDeCores(principal, destaque) {
  if (!corValida(principal) || !corValida(destaque)) return 'Escolha uma cor válida.'
  if (contraste(principal, '#ffffff') < 4.5) {
    return 'A cor principal está clara demais: o texto branco dos botões ficaria ilegível. Escolha um tom mais escuro.'
  }
  if (contraste(principal, destaque) < 5) {
    return 'A cor de destaque está parecida demais com a cor principal: os textos do rodapé ficariam ilegíveis. Escolha um tom mais claro.'
  }
  return null
}

// ---- Tons derivados ----
// Relação com o azul original (#1a365d = matiz 215°, saturação 56%, luminosidade 23%).
const TONS = {
  '--vm-tom-1': [46.7, 97.1],
  '--vm-tom-2': [36.4, 95.7],
  '--vm-tom-3': [25.9, 94.7],
  '--vm-tom-4': [29.4, 96.7],
  '--vm-tom-5': [25, 98.4],
  '--vm-tom-borda': [18.6, 83.1],
  '--vm-tom-6': [33.3, 87.6],
  '--vm-tom-7': [41.7, 95.3],
}

export function variaveisDoTema(principal, destaque) {
  const vars = {}
  if (corValida(principal) && principal.toLowerCase() !== COR_PRINCIPAL_PADRAO) {
    const [h, s, l] = hexParaHsl(principal)
    const fator = Math.min(1.3, s / 56.3)
    vars['--vm-azul'] = principal
    vars['--vm-azul-medio'] = hslParaHex(h - 4, s * 1.23, l + 3.6)
    vars['--vm-azul-escuro'] = hslParaHex(h, s * 1.1, l * 0.665)
    vars['--vm-azul-vivo'] = hslParaHex(h - 4, s * 1.25, Math.min(l * 1.78, 45))
    for (const [nome, [sOrig, lOrig]] of Object.entries(TONS)) vars[nome] = hslParaHex(h, sOrig * fator, lOrig)
  }
  if (corValida(destaque) && destaque.toLowerCase() !== COR_DESTAQUE_PADRAO) {
    vars['--vm-bege'] = destaque
    vars['--vm-fundo-carrossel'] = destaque
  }
  return vars
}

// Valores originais (usados na prévia do painel)
export const VALORES_PADRAO = {
  '--vm-azul': COR_PRINCIPAL_PADRAO,
  '--vm-azul-medio': '#154374',
  '--vm-azul-escuro': '#0f2440',
  '--vm-bege': COR_DESTAQUE_PADRAO,
  '--vm-fundo-carrossel': '#f6f1e4',
  '--vm-tom-1': '#f4f7fb',
  '--vm-tom-2': '#f0f4f8',
  '--vm-tom-3': '#eef1f5',
  '--vm-tom-4': '#f4f6f9',
  '--vm-tom-5': '#fafbfc',
  '--vm-tom-borda': '#ccd3dc',
  '--vm-tom-6': '#d5deea',
  '--vm-tom-7': '#eef2f8',
  '--vm-azul-vivo': '#1f67b4',
}

const NOMES = ['--vm-azul', '--vm-azul-medio', '--vm-azul-escuro', '--vm-azul-vivo', '--vm-bege', '--vm-fundo-carrossel', ...Object.keys(TONS)]

function trocarLink(rel, href) {
  let link = document.querySelector(`link[rel="${rel}"]`)
  if (!link) {
    link = document.createElement('link')
    link.rel = rel
    document.head.appendChild(link)
  }
  if (link.getAttribute('href') !== href) {
    link.removeAttribute('type')
    link.href = href
  }
}

// Aplica no site. Também guarda no aparelho para a próxima visita abrir já com as cores certas.
export function aplicarTema({ corPrincipal, corDestaque, icone } = {}, { guardar = true } = {}) {
  const raiz = document.documentElement
  const vars = variaveisDoTema(corPrincipal, corDestaque)
  for (const nome of NOMES) {
    if (vars[nome]) raiz.style.setProperty(nome, vars[nome])
    else raiz.style.removeProperty(nome)
  }
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta && corValida(corPrincipal) && corPrincipal.toLowerCase() !== COR_PRINCIPAL_PADRAO) meta.content = corPrincipal
  trocarLink('icon', icone || ICONE_PADRAO)
  if (guardar) {
    try { localStorage.setItem(CHAVE, JSON.stringify({ corPrincipal, corDestaque, icone })) } catch { /* sem armazenamento */ }
  }
}

// Chamado antes de o site aparecer: evita piscar com as cores antigas
export function aplicarTemaGuardado() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) || 'null')
    if (salvo) aplicarTema(salvo, { guardar: false })
  } catch { /* ignora */ }
}
