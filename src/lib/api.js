import { API_URL } from '../config.js'

export const TOKEN_KEY = 'vdm_token'

export function lerToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

// fetch com JSON, token de login e mensagens de erro vindas da API.
export async function api(caminho, { method = 'GET', body } = {}) {
  const headers = {}
  const token = lerToken()
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let resposta
  try {
    resposta = await fetch(API_URL + caminho, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      // O servidor gratuito pode levar até ~1 minuto para "acordar"; depois disso, desiste.
      signal: AbortSignal.timeout(75000),
    })
  } catch (e) {
    if (e?.name === 'TimeoutError') {
      throw new Error('O servidor demorou demais para responder. Tente novamente em instantes.')
    }
    throw new Error('Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.')
  }

  const dados = await resposta.json().catch(() => null)
  if (!resposta.ok) {
    const erro = new Error(dados?.error || 'Algo deu errado. Tente novamente.')
    erro.status = resposta.status
    erro.dados = dados
    throw erro
  }
  return dados
}

// Baixa um arquivo protegido (ex.: CSV dos relatórios) usando o login atual.
export async function baixarArquivo(caminho, nomePadrao) {
  const token = lerToken()
  const resposta = await fetch(API_URL + caminho, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
  if (!resposta.ok) {
    const dados = await resposta.json().catch(() => null)
    throw new Error(dados?.error || 'Não foi possível baixar o arquivo.')
  }
  const nome = /filename="([^"]+)"/.exec(resposta.headers.get('Content-Disposition') || '')?.[1] || nomePadrao
  const url = URL.createObjectURL(await resposta.blob())
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Envia uma foto (já reduzida) e devolve a URL pública dela.
export async function enviarImagem(blob) {
  const token = lerToken()
  let resposta
  try {
    resposta = await fetch(`${API_URL}/imagens`, {
      method: 'POST',
      headers: { 'Content-Type': blob.type || 'application/octet-stream', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: blob,
      signal: AbortSignal.timeout(75000),
    })
  } catch {
    throw new Error('Não foi possível enviar a foto. Verifique a internet e tente de novo.')
  }
  const dados = await resposta.json().catch(() => null)
  if (!resposta.ok) throw new Error(dados?.error || 'Não foi possível enviar a foto.')
  return dados.url
}
