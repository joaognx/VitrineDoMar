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
