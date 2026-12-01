import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth.js'
import { api, lerToken, guardarToken, limparToken, tokenLembrado } from '../lib/api.js'

export default function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [carregando, setCarregando] = useState(() => Boolean(lerToken()))

  const salvarSessao = useCallback(({ token, usuario }, lembrar) => {
    guardarToken(token, lembrar)
    setUsuario(usuario)
    return usuario
  }, [])

  const sair = useCallback(() => {
    limparToken()
    setUsuario(null)
  }, [])

  // Qualquer resposta "não autorizado" (login vencido) desloga em todo o site
  useEffect(() => {
    const aoExpirar = () => setUsuario(null)
    window.addEventListener('sessao-expirada', aoExpirar)
    return () => window.removeEventListener('sessao-expirada', aoExpirar)
  }, [])

  // Recupera a sessão ao abrir o site.
  useEffect(() => {
    if (!lerToken()) return
    api('/auth/eu')
      .then(setUsuario)
      .catch(() => { /* 401 já limpa a sessão no api() */ })
      .finally(() => setCarregando(false))
  }, [])

  const valor = useMemo(() => ({
    usuario,
    carregando,
    isAdmin: usuario?.role === 'ADMIN',
    entrar: (email, password, lembrar) => api('/auth/login', { method: 'POST', body: { email, password, lembrar } })
      .then((r) => salvarSessao(r, lembrar)),
    // Retorna o usuário logado, ou { verificacaoPendente, email } quando precisa confirmar o e-mail.
    cadastrar: (dados, lembrar) => api('/auth/cadastro', { method: 'POST', body: { ...dados, lembrar } })
      .then((r) => (r.token ? salvarSessao(r, lembrar) : r)),
    verificarEmail: (email, codigo, lembrar) => api('/auth/verificar', { method: 'POST', body: { email, codigo, lembrar } })
      .then((r) => salvarSessao(r, lembrar)),
    reenviarCodigo: (email) => api('/auth/reenviar-codigo', { method: 'POST', body: { email } }),
    esqueciSenha: (email) => api('/auth/esqueci-senha', { method: 'POST', body: { email } }),
    redefinirSenha: (email, codigo, password, lembrar) =>
      api('/auth/redefinir-senha', { method: 'POST', body: { email, codigo, password, lembrar } }).then((r) => salvarSessao(r, lembrar)),
    // Ao trocar a senha, os outros aparelhos saem e este recebe um novo acesso
    atualizar: (dados) => {
      const lembrar = tokenLembrado()
      return api('/auth/eu', { method: 'PUT', body: { ...dados, lembrar } }).then(({ token, ...u }) => {
        if (token) guardarToken(token, lembrar)
        setUsuario(u)
        return u
      })
    },
    sair,
  }), [usuario, carregando, salvarSessao, sair])

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
