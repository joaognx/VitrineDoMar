// Contador de buscas em andamento na loja, para a barrinha de carregamento do topo.
let emAndamento = 0
const ouvintes = new Set()

const avisar = () => ouvintes.forEach((f) => f(emAndamento))

export function ouvirCarregamento(f) {
  ouvintes.add(f)
  return () => ouvintes.delete(f)
}

// Envolve uma busca: conta enquanto ela não termina
export async function comCarregamento(promessa) {
  emAndamento++
  avisar()
  try {
    return await promessa
  } finally {
    emAndamento--
    avisar()
  }
}

// Conta também as buscas feitas direto com fetch para a API da loja
// (listas de produtos, categorias…), sem precisar mexer em cada página.
export function acompanharFetch(urlApi) {
  if (typeof window === 'undefined' || window.__fetchAcompanhado) return
  window.__fetchAcompanhado = true
  const original = window.fetch.bind(window)
  window.fetch = (entrada, opcoes) => {
    const url = typeof entrada === 'string' ? entrada : entrada?.url || ''
    if (!url.startsWith(urlApi) || opcoes?.silencioso) return original(entrada, opcoes)
    return comCarregamento(original(entrada, opcoes))
  }
}
