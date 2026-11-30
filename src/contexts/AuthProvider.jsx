import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth.js'
import { api, lerToken, TOKEN_KEY } from '../lib/api.js'

export default function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [carregando, setCarregando] = useState(() => Boolean(lerToken()))

  const salvarSessao = useCallback(({ token, usuario }) => {
    localStorage.setItem(TOKEN_KEY, token)
    setUsuario(usuario)
    return usuario
  }, [])

  const sair = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUsuario(null)
  }, [])

  // Recupera a sessão ao abrir o site.
  useEffect(() => {
    if (!lerToken()) return
    api('/auth/eu')
      .then(setUsuario)
      .catch((e) => {
        if (e.status === 401) localStorage.removeItem(TOKEN_KEY)
      })
      .finally(() => setCarregando(false))
  }, [])

  const valor = useMemo(() => ({
    usuario,
    carregando,
    isAdmin: usuario?.role === 'ADMIN',
    entrar: (email, password) => api('/auth/login', { method: 'POST', body: { email, password } }).then(salvarSessao),
    // Retorna o usuário logado, ou { verificacaoPendente, email } quando precisa confirmar o e-mail.
    cadastrar: (dados) => api('/auth/cadastro', { method: 'POST', body: dados })
      .then((r) => (r.token ? salvarSessao(r) : r)),
    verificarEmail: (email, codigo) => api('/auth/verificar', { method: 'POST', body: { email, codigo } }).then(salvarSessao),
    reenviarCodigo: (email) => api('/auth/reenviar-codigo', { method: 'POST', body: { email } }),
    esqueciSenha: (email) => api('/auth/esqueci-senha', { method: 'POST', body: { email } }),
    redefinirSenha: (email, codigo, password) =>
      api('/auth/redefinir-senha', { method: 'POST', body: { email, codigo, password } }).then(salvarSessao),
    atualizar: (dados) => api('/auth/eu', { method: 'PUT', body: dados }).then((u) => { setUsuario(u); return u }),
    sair,
  }), [usuario, carregando, salvarSessao, sair])

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>
}
